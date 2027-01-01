import * as THREE from 'three';
import { smooth } from './streetTextures';

/** Everything printed on street furniture, on one sheet. */

type Ctx = CanvasRenderingContext2D;
const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const ROUND = '"Avenir Next", "Trebuchet MS", Helvetica, Arial, sans-serif';
const DIN = '"DIN Alternate", "Bahnschrift", "Roboto Condensed", Arial, sans-serif';
const SERIF = '"Hoefler Text", Garamond, "Times New Roman", serif';
const SLAB = '"Superclarendon", Clarendon, Rockwell, "Roboto Slab", Georgia, serif';
const JUGEND = '"Arts and Crafts", "Herculanum", "Papyrus", "Skia", Optima, "Gill Sans", sans-serif';

// The near press takes the same text, positions and inks for the vector layer.
export type PrintLine = (s: string, x: number, y: number, font: string, color: string, max: number | undefined, align: CanvasTextAlign) => void;
export const separateInk = new WeakMap<Ctx, PrintLine>();

/** a line of text, squeezed to `max` */
function line(x: Ctx, s: string, px: number, py: number, font: string, color: string, max?: number, align: CanvasTextAlign = 'left') {
  x.font = font;
  x.fillStyle = color;
  x.textAlign = align;
  x.textBaseline = 'alphabetic';
  const compose = separateInk.get(x);
  if (compose) compose(s, px, py, font, color, max, align);
  else x.fillText(s, px, py, max);
}
const fill = (x: Ctx, c: string, w: number, h: number) => {
  x.fillStyle = c;
  x.fillRect(0, 0, w, h);
};
// A small sheet remains visible at street distance while a fresh impression
// is made for the pair of panels nearest the eye.
let proofs: ImageBitmap | undefined;
export async function preparePrints() {
  if (!proofs && typeof createImageBitmap === 'function') {
    const url = new URL('./proofs.webp', import.meta.url);
    proofs = await fetch(url).then(r => r.blob()).then(b => createImageBitmap(b)).catch(() => undefined);
  }
}
function art(x: Ctx, detail: ImageBitmap | undefined, i: number, y: number, h: number) {
  if (detail) x.drawImage(detail, 0, y, 300, h);
  else if (proofs) x.drawImage(proofs, i * 300, 0, 300, 420, 0, y, 300, h);
}

function slogan(...words: string[]): [number, number, (x: Ctx, w: number, h: number) => void] {
  return [210, 100, (x, w, h) => {
    fill(x, '#e96417', w, h);
    x.fillStyle = '#df8820';
    x.fillRect(1, 1, 191, 77);
    words.forEach((s, i) => line(x, s, 7, 23 + 23 * i, `800 20px ${ROUND}`, '#fffdf7', i === 2 ? 160 : 180));
    line(x, 'Stadt', 7, 88, `700 7px ${SANS}`, '#fff');
    line(x, 'Wien', 7, 95, `700 7px ${SANS}`, '#fff');
    ['Abfallwirtschaft,', 'Straßenreinigung', 'und Fuhrpark'].forEach((s, i) => line(x, s, 32, 87 + 4 * i, `500 3.6px ${SANS}`, '#fff'));
    x.fillStyle = '#fff';
    x.fillRect(29, 82, 0.45, 13);
    x.fillRect(173, 60, 19, 18);
    line(x, '48', 174, 74, `italic 900 14px ${ROUND}`, '#144a87', 17);
    line(x, '8', 182, 74, `italic 900 14px ${ROUND}`, '#bd2427', 9);
    x.fillStyle = '#fff';
    x.fillRect(193, 75, 6, 7);
    x.fillStyle = '#ce251d';
    x.fillRect(195.6, 75, 0.8, 7);
    x.fillRect(193, 77, 6, 0.8);
    // Abrasion near the edge where the bucket is handled.
    for (let i = 0; i < 48; i++) {
      x.fillStyle = i % 3 ? '#f5ead997' : '#73381573';
      x.fillRect(176 + 12 * Math.sin(i * 11), 44 + 6 * Math.cos(i * 3), 0.4 + i % 2, 0.3 + (i % 3) * 0.42);
    }
  }];
}

// Wiener Linien line panel colours, with the white-on-black station legend.
function station(title: string, lines: number[]): [number, number, (x: Ctx, w: number, h: number) => void] {
  const colours = ['', '#d82239', '#99518a', '#df762b', '#218157'];
  return [222, 32, (x, w, h) => {
    fill(x, '#202329', w, h);
    lines.forEach((n,i) => {
      x.fillStyle = colours[n];
      x.fillRect(4 + i*30, 3, 27, 26);
      line(x, 'U' + n, 17.5 + i*30, 23, `700 19px ${SANS}`, '#fff', 25, 'center');
    });
    const left = 8 + 30 * lines.length;
    line(x, title, left, 23, `600 21px ${SANS}`, '#fbfaf7', w - left - 6);
  }];
}

function price(title: string, amount: string): [number,number,(x:Ctx,w:number,h:number)=>void] {
  return [152, 56, (x,w,h)=>{
    fill(x,'#fff6df',w,h);
    line(x,title,w/2,22,`600 20px ${SANS}`,'#37251c',w-8,'center');
    line(x,'€ '+amount,w/2,49,`bold 24px ${SANS}`,'#872926',w-8,'center');
  }];
}

export const SHEET = {
  apricot: price('Marillenkrapfen','3,30'),
  berry: price('Heidelbeermuffin','4,90'),
  roll: price('Zimtschnecke','3,30'),
  apple: price('Apfelkrapfen','4,00'),
  cabin: price('Restackd 55 cm','270,00'),
  mediumCase: price('2Wander 69 cm','280,00'),
  largeCase: price('Prodiver 75 cm','300,00'),
  karlsplatz: station('Karlsplatz', [1, 2, 4]),
  stephansplatz: station('Stephansplatz', [1, 3]),
  herrengasse: station('Herrengasse', [3]),
  museumsquartier: station('Museumsquartier', [2]),
  volkstheater: station('Volkstheater', [2, 3]),
  stubentor: station('Stubentor', [3]),
  schottentor: station('Schottentor', [2]),
  rathaus: station('Rathaus', [2]),
  operCafe: [218, 30, (x,w,h) => {
    fill(x,'#71272d',w,h);
    line(x,'15 süße Minuten',w/2,22,`italic 700 21px ${SERIF}`,'#fff1cd',w-12,'center');
  }],
  operKangal: [180, 30, (x,w,h) => {
    fill(x,'#eee5d0',w,h);
    line(x,'KANGAL',w/2,23,`600 21px ${SANS}`,'#652b24',w-20,'center');
  }],
  domBox: [258, 32, (x,w,h) => {
    fill(x,'#e4edf0',w,h);
    line(x,'Stephansplatz',15,24,`600 23px ${SANS}`,'#131a22',164);
    for (const [i,n] of [1,3].entries()) {
      x.fillStyle=i?'#d86c2b':'#c22234';
      x.fillRect(186+31*i,4,28,24);
      line(x,'U'+n,200+31*i,23,`700 18px ${SANS}`,'#ffffff',26,'center');
    }
  }],
  escalatorStop: [26, 98, (x,w,h) => {
    fill(x,'#ae2130',w,h);
    for (const [i,c] of [...'STOP'].entries()) line(x,c,13,21+i*23,`700 21px ${SANS}`,'#fff9e9',23,'center');
  }],
  opernpassage: [254, 32, (x, w, h) => {
    fill(x, '#f9e7c1', w,h);
    line(x, 'O P E R N P A S S A G E', w / 2, 24, `400 22px ${SANS}`, '#333835', w-10, 'center');
  }],
  jubilee: [300, 420, (x, w, h) => {
    fill(x, '#f6f5f0', w, h);
    x.fillStyle = '#1f93a8';
    x.fillRect(0, 14, w, 13);
    ['170 Jahre', 'Litfaßsäule!'].forEach((s, i) => line(x, s, w / 2, 145 + i * 50, `500 46px ${SANS}`, '#1f93a8', w - 26, 'center'));
    line(x, 'Ich bin KultUR gut', w / 2, 236, `500 22px ${SANS}`, '#2f3b40', w - 40, 'center');
    line(x, 'und 170 Jahre.', w / 2, 264, `400 22px ${SANS}`, '#2f3b40', w - 40, 'center');
    x.fillRect(20, h - 42, w - 40, 1);
    line(x, '1855   /   2025', 20, 399, `700 10px ${SANS}`, '#1f93a8');
    line(x, 'KULTURFORMAT', 280, 399, `500 10px ${SANS}`, '#1f93a8', 100, 'right');
  }],
  holbein: [300, 420, (x, w, h, image?: ImageBitmap) => {
    fill(x, '#183d3b', w, h);
    art(x, image, 0, -7, 442);
    const g = x.createLinearGradient(0, 205, 0, h);
    g.addColorStop(0, '#170d0800');
    g.addColorStop(1, '#160f0aea');
    x.fillStyle = g;
    x.fillRect(0, 205, w, h - 205);
    line(x, 'KUNSTHISTORISCHES MUSEUM WIEN', 18, 25, `600 10px ${SANS}`, '#f4ebde', 256);
    ['Holbein', 'Burgkmair', 'Dürer'].forEach((s, i) => line(x, s, 16, 267 + i * 44, `400 46px ${SERIF}`, '#fff7e8', 265));
    x.fillStyle = '#dec799';
    x.fillRect(18, 368, 264, 0.6);
    line(x, 'RENAISSANCE IM NORDEN', 18, 385, `600 11px ${SANS}`, '#f7e9cb');
    line(x, '19. MÄRZ – 30. JUNI 2024', 18, 402, `500 10px ${SANS}`, '#f7e9cb');
    line(x, 'KHM.AT', 282, 402, `700 10px ${SANS}`, '#f7e9cb', 70, 'right');
  }],
  concert: [300, 420, (x, w, h) => {
    fill(x, '#171b27', w, h);
    for (let i = 0; i < 37; i++) {
      x.strokeStyle = i % 5 ? '#b74a39' : '#eabb73';
      x.lineWidth = 0.82;
      x.beginPath();
      x.ellipse(232, 120, 40 + i * 2.6, 100, 0.1 + i * 0.08, 0, Math.PI * 2);
      x.stroke();
    }
    line(x, 'WIENER MUSIKVEREIN', 18, 26, `600 12px ${SANS}`, '#f8edcc');
    ['Johann', 'Strauss'].forEach((s, i) => line(x, s, 14, 174 + i * 55, `italic 60px ${SERIF}`, '#fff4dc'));
    line(x, '1825   —   2025', 18, 260, `600 18px ${SANS}`, '#eabb73');
    ['An der schönen blauen Donau, op. 314', 'Kaiser-Walzer, op. 437', 'Ouvertüre zu Die Fledermaus'].forEach((s, i) => line(x, s, 18, 306 + i * 19, `500 13px ${SANS}`, '#f9eddf'));
    line(x, 'Goldener Saal', 18, 391, `400 23px ${SERIF}`, '#eabb73');
    line(x, 'musikverein.at', 282, 390, `500 10px ${SANS}`, '#f8edcc', 84, 'right');
  }],
  museum: [300, 420, (x, w, h, image?: ImageBitmap) => {
    fill(x, '#123b4a', w, h);
    art(x, image, 1, 0, 301);
    line(x, 'GUSTAV KLIMT    /    EMILIE FLÖGE    /    1902', 14, 318, `500 8px ${SANS}`, '#f2c974');
    line(x, 'Wien Museum', 12, 361, `700 38px ${SANS}`, '#fff', 276);
    line(x, 'WIEN. MEINE GESCHICHTE', 14, 386, `600 16px ${SANS}`, '#ead8b7', 270);
    line(x, 'Karlsplatz 8   •   1040 Wien', 14, 407, `500 10px ${SANS}`, '#fff');
  }],
  binJoke: slogan('A ECHTER', 'WIENER HAUT', 'NIX RUNTER!'),
  family: slogan('ICH', 'GEHÖRE', 'ZUR FAMÜLLIE.'),
  missed: slogan('ICH HAB’', 'DICH', 'verMIST.'),
  ash: [120, 62, (x, w, h) => {
    fill(x, '#e87b1d', w, h);
    ['Host an', 'Tschick?'].forEach((s, i) => line(x, s, w / 2, 28 + 19 * i, `700 17px ${ROUND}`, '#fff', 82, 'center'));
  }],
  sticker: [58, 72, (x, w, h) => {
    fill(x, '#e1e3dd', w, h);
    x.strokeStyle = '#242830';
    x.lineWidth = 1.4;
    for (let i = 0; i < 12; i++) {
      x.beginPath();
      x.moveTo(29, 51);
      x.lineTo(6 + 4 * i, 15 + 17 * Math.abs(Math.cos(i * 0.7)));
      x.stroke();
    }
    line(x, 'WIEN', 29, 11, `900 12px ${DIN}`, '#272932', 46, 'center');
    line(x, '1010', 29, 66, `700 14px ${DIN}`, '#272932', 46, 'center');
  }],
  binPhone: [420, 66, (x, w, h) => {
    fill(x, '#e85813', w, h);
    line(x, 'Misttelefon', 210, 26, `800 25px ${ROUND}`, '#fff', 144, 'center');
    line(x, '☎ 546 48', 198, 56, `800 23px ${ROUND}`, '#fff', 116, 'center');
    x.fillStyle = '#fff';
    // qrencode -m 0 https://www.wien.gv.at/umwelt/ma48/
    const code = [0x1fc44f7f, 0x10488641, 0x1752205d, 0x1749875d, 0x1749925d, 0x10477f41, 0x1fd5557f, 0x121e00, 0x1df139c4, 0x181b8149, 0xbe751c7, 0x98ded52, 0xc466bcb, 0x109e4ce9, 0x940992b, 0x19aa3d0a, 0x196d08eb, 0xcaf89cd, 0x127340e3, 0xa1ded0a, 0x116659f0, 0x1e5317, 0x1fd0835b, 0x105a3919, 0x175939f1, 0x17439f17, 0x175f4239, 0x1051db52, 0x1fda7d3b];
    code.forEach((row,j) => {
      for (let i=0;i<code.length;i++) if (row & (1 << (code.length-1-i))) x.fillRect(261+i,32+j,1,1);
    });
  }],
  // items/post-box/furn-1.jpg
  post: [120, 100, (x, w, h) => {
    fill(x, '#e9e9e2', w, h);
    x.fillStyle = '#f0c400';
    x.fillRect(6, 7, 22, 14);
    line(x, 'Montag – Freitag', 34, 19, `600 11px ${SANS}`, '#22252a', 80);
    x.strokeStyle = '#8b8d8e';
    x.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) x.strokeRect(6, 30 + i * 11, w - 12, 11);
    ['Montag – Freitag', 'Samstag', 'Sonn- und Feiertag', 'Standort'].forEach((s, i) => {
      line(x, s, 9, 38 + i * 11, `600 6px ${SANS}`, '#282929', 64);
      line(x, ['17:00', '12:00', '–', '1010 Wien'][i], 110, 38 + i * 11, `500 6px ${SANS}`, '#282929', 35, 'right');
    });
    line(x, 'Briefkastenleerung   •   post.at', 6, 87, `600 7px ${SANS}`, '#24262a', 108);
  }],
  // items/phone-booth/furn-1.jpg
  telekom: [220, 60, (x, w, h) => {
    fill(x, '#a9c71f', w, h);
    x.fillStyle = '#d5263a';
    x.fillRect(120, 0, 72, h);
    x.fillStyle = '#20202a';
    x.fillRect(136, 0, 40, h);
    ['TELE', 'KOM', 'AUS', 'TRIA'].forEach((s, i) => line(x, s, 140, 14 + i * 14, `700 14px ${SANS}`, '#fff', 34));
  }],
  // items/trinkbrunnen/furn-1,2.jpg
  water: [170, 90, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    fill(x, '#b7bcbf', w, h);
    line(x, 'TRINK', w / 2, 40, `500 40px ${ROUND}`, '#58a5d4', w - 16, 'center');
    line(x, 'WASSER!', w / 2, 78, `500 38px ${ROUND}`, '#58a5d4', w - 12, 'center');
  }],
  // items/taxi-sign/furn-1.jpg
  taxi: [230, 310, (x, w, h) => {
    fill(x, '#f9b31a', w, h);
    x.strokeStyle = '#1c1a17';
    x.lineWidth = 7;
    x.strokeRect(11, 11, w - 22, h - 22);
    x.lineWidth = 3;
    x.beginPath();
    x.roundRect(w / 2 - 22, 27, 44, 21, 5);
    x.stroke();
    line(x, 'TAXI', w / 2, 44, `700 17px ${DIN}`, '#1c1a17', 36, 'center');
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(64, 82);
    x.lineTo(76, 55);
    x.lineTo(w - 76, 55);
    x.lineTo(w - 64, 82);
    x.stroke();
    x.beginPath();
    x.roundRect(55, 78, w - 110, 40, 9);
    x.fill();
    x.fillRect(68, 112, 13, 22);
    x.fillRect(w - 81, 112, 13, 22);
    x.fillStyle = '#f9b31a';
    for (const px of [72, w - 72]) {
      x.beginPath();
      x.arc(px, 96, 8, 0, 7);
      x.fill();
    }
    line(x, 'TAXI', w / 2, 224, `700 92px ${DIN}`, '#1c1a17', 160, 'center');
    x.beginPath();
    x.moveTo(38, 262);
    x.lineTo(62, 240);
    x.lineTo(62, 253);
    x.lineTo(w - 52, 253);
    x.lineTo(w - 52, 271);
    x.lineTo(62, 271);
    x.lineTo(62, 284);
    x.fill();
  }],
  // items/ticket-machine/furn-1.jpg
  ticket: [120, 40, (x, w, h) => {
    fill(x, '#f3efe2', w, h);
    line(x, 'Fahrscheine', w / 2, 17, `600 17px ${SANS}`, '#24262a', w - 10, 'center');
    line(x, 'Tickets', w / 2, 34, `600 17px ${SANS}`, '#24262a', w - 10, 'center');
  }],
  ticketPanel: [100, 260, (x, w, h) => {
    fill(x, '#ef8a1d', w, h);
    x.fillStyle = '#d7d8d5';
    x.fillRect(12, 6, 78, 104);
    ['WIENER LINIEN', 'Ihre Auswahl', '1 Fahrt WIEN', '24 Stunden WIEN', '7 Tage WIEN', 'Weitere Tickets', 'Zurück'].forEach((s, i) => {
      x.fillStyle = i === 0 ? '#cd2837' : '#f3f1e9';
      x.fillRect(16, 11 + 14 * i, 70, 11);
      line(x, s, 19, 19 + 14 * i, `600 6px ${SANS}`, i ? '#353b47' : '#fff', 64);
    });
    x.fillStyle = '#e9e4ef';
    x.fillRect(26, 120, 42, 26);
    x.fillStyle = '#33363a';
    x.beginPath();
    x.roundRect(24, 156, 50, 24, 4);
    x.fill();
    line(x, 'N02', 12, h - 10, `700 21px ${SANS}`, '#2a241c');
  }],
  // items/tram-shelter/furn-3..6.jpg
  stop: [220, 150, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    fill(x, '#f6f4ee', w, h);
    line(x, 'STRASSENBAHN', w / 2, 52, `700 22px ${SANS}`, '#23262b', 160, 'center');
    line(x, 'HALTESTELLE', w / 2, 116, `700 22px ${SANS}`, '#23262b', 150, 'center');
    x.fillStyle = '#c8202e';
    x.fillRect(80, 66, 60, 7);
    x.fillRect(92, 79, 36, 7);
  }],
  timetable: [130, 180, (x, w, h) => {
    fill(x, '#f5f4ef', w, h);
    x.fillStyle = '#d3222c';
    x.fillRect(0, 0, w, 26);
    line(x, 'Wiener Linien', 8, 19, `700 16px ${SANS}`, '#fff');
    // Wiener Linien, line 43, Schottentor, stop 1345 (7 January 2027).
    line(x, '43    Schottentor  ›  Neuwaldegg', 7, 39, `700 8px ${SANS}`, '#252735', 116);
    line(x, 'Sonn- und Feiertag   /   ab 7. Jänner 2027', 7, 50, `600 5.5px ${SANS}`, '#252735', 115);
    const departures = ['20  40','00  20  40','00  20  38  53','08  23  38  53','08  23  38  53','05  15  25  35  45  55','05  15  25  35  45  55','05  15  22  30  37  45  52','00  07  15  22  30  37  45  52','00  07  15  22  30  37  45  55','05  15  25  35  45  55','08  23  38  53'];
    departures.forEach((minutes, i) => {
      if (i % 2) { x.fillStyle = '#dfe4e5'; x.fillRect(5, 54 + i * 9, 120, 9); }
      line(x, ['05','06','07','08','09','10','11','12','13–18','19','20–22','23'][i], 8, 61 + i * 9, `700 6px ${SANS}`, '#b42025', 19);
      line(x, minutes, 31, 61 + i * 9, `500 6px ${SANS}`, '#20242e', 91);
    });
    line(x, 'Auszug   •   Haltestelle 1345   •   wienerlinien.at', 7, 174, `600 5px ${SANS}`, '#252735', 115);
  }],
  map: [220, 260, (x, w, h) => {
    fill(x, '#efe8d6', w, h);
    x.fillStyle = '#24405a';
    x.fillRect(0, 0, w, 30);
    line(x, 'Innere Stadt', 10, 22, `600 19px ${SANS}`, '#fff');
    x.fillStyle = '#bfd3a5';
    x.beginPath();
    x.ellipse(60, 190, 44, 30, 0.7, 0, 7);
    x.fill();
    x.strokeStyle = '#fff';
    x.lineWidth = 8;
    x.beginPath();
    x.arc(118, 142, 86, 0.5, 4.4);
    x.stroke();
    x.lineWidth = 3.5;
    for (let i = 0; i < 9; i++) {
      x.beginPath();
      x.moveTo(20 + i * 24, 40);
      x.lineTo(40 + ((i * 67) % 160), h - 14);
      x.moveTo(8, 50 + i * 23);
      x.lineTo(w - 8, 44 + ((i * 59) % 190));
      x.stroke();
    }
    x.fillStyle = '#c8322d';
    x.beginPath();
    x.arc(126, 130, 6, 0, 7);
    x.fill();
  }],
  // graben/furn-15,16.jpg
  wc: [130, 110, (x, w, h) => {
    fill(x, '#fffaf0', w, h);
    line(x, 'WC', w / 2, 78, `700 62px ${JUGEND}`, '#b0322b', w - 22, 'center');
  }],
  damenDoor: [180, 50, (x,w,h) => {
    fill(x,'#fff0d2',w,h);
    line(x,'DAMEN',w/2,36,`700 32px ${JUGEND}`,'#532c22',w-16,'center');
  }],
  herrenDoor: [180, 50, (x,w,h) => {
    fill(x,'#ffdb91',w,h);
    line(x,'HERREN',w/2,36,`700 32px ${JUGEND}`,'#733919',w-16,'center');
  }],
  damen: [130, 110, (x, w, h) => {
    fill(x, '#fffdf8', w, h);
    line(x, 'DAMEN', w / 2, 66, `700 36px ${JUGEND}`, '#b0322b', w - 16, 'center');
  }],
  herren: [130, 110, (x, w, h) => {
    fill(x, '#fffdf8', w, h);
    line(x, 'HERREN', w / 2, 66, `700 34px ${JUGEND}`, '#b0322b', w - 14, 'center');
  }],
  ubahn: [150, 150, (x, w, h) => {
    fill(x, '#153057', w, h);
    x.fillStyle = '#0757a3';
    x.beginPath();
    x.arc(75, 75, 73, 0, Math.PI * 2);
    x.fill();
    x.strokeStyle = '#fff';
    x.lineWidth = 19;
    x.beginPath();
    x.moveTo(48, 28);
    x.lineTo(48, 86);
    x.arc(75, 88, 27, Math.PI, 0, true);
    x.lineTo(102, 28);
    x.stroke();
  }],
  // items/wienmobil-rad/furn-1,2.jpg
  dock: [90, 90, (x, w, h) => {
    fill(x, '#f3f3f1', w, h);
    x.fillStyle = '#d9142c';
    x.beginPath();
    x.arc(20, 32, 6, 0, 7);
    x.fill();
    line(x, 'WienMobil', 29, 37, `500 11px ${SANS}`, '#d9142c');
    line(x, '11', w / 2, 72, `600 34px ${SANS}`, '#22252a', 50, 'center');
  }],
  stele: [50, 420, (x, w, h) => {
    fill(x, '#d9142c', w, h);
    x.save();
    x.translate(35, h - 24);
    x.rotate(-Math.PI / 2);
    line(x, 'WienMobil Rad', 0, 0, `700 34px ${SANS}`, '#fff');
    x.restore();
    x.strokeStyle = '#fff';
    x.lineWidth = 4;
    x.beginPath();
    x.arc(w / 2, 34, 13, 0, 7);
    x.stroke();
  }],
  dog: [100, 110, (x, w, h) => {
    fill(x, '#2f8a3f', w, h);
    x.fillStyle = '#fff';
    x.beginPath();
    x.roundRect(28, 44, 42, 17, 6);
    x.fill();
    x.fillRect(30, 56, 7, 20);
    x.fillRect(60, 56, 7, 20);
    x.beginPath();
    x.ellipse(74, 38, 13, 8, 0.2, 0, 7);
    x.fill();
    x.lineWidth = 5;
    x.strokeStyle = '#fff';
    x.beginPath();
    x.moveTo(30, 47);
    x.quadraticCurveTo(16, 38, 18, 28);
    x.stroke();
    line(x, 'Hundekot-Sackerl', w / 2, 98, `700 14px ${SANS}`, '#fff', w - 10, 'center');
  }],
  board: [320, 144, (x, w, h) => {
    fill(x, '#141518', w, h);
    ([['1', 'Prater Hauptallee', '2'], ['2', 'Dornbach', '4'], ['D', 'Nussdorf', '7']]).forEach(([l, to, min], i) => {
      line(x, l, 12, 38 + i * 42, `700 32px ${DIN}`, '#ffa630');
      line(x, to, 48, 38 + i * 42, `700 32px ${DIN}`, '#ffa630', 214);
      line(x, min, w - 14, 38 + i * 42, `700 32px ${DIN}`, '#ffa630', 40, 'right');
    });
  }],
  red: [60, 60, (x, w, h) => lens(x, w, h, '#ff6a4e', '#c92418')],
  amber: [60, 60, (x, w, h) => lens(x, w, h, '#5e4a22', '#3d3017')],
  green: [60, 60, (x, w, h) => lens(x, w, h, '#1f5440', '#12352a')],
  wait: [70, 70, (x, w, h) => figure(x, w, h, '#ff5a44')],
  // the two tablets of the monument to Julius Raab (Commons "Wien 01 Julius-Raab-Denkmal a")
  raabLeft: [300, 210, (x, w, h) => {
    fill(x, '#77787a', w, h);
    line(x, 'Julius Raab', w / 2, 66, `500 46px ${SERIF}`, '#1c1d1f', 220, 'center');
    line(x, '(1891 – 1964)', w / 2, 102, `500 30px ${SERIF}`, '#1c1d1f', 190, 'center');
    ['Bundeskanzler der Republik', 'Österreich von 1953 bis 1961'].forEach((s, i) => line(x, s, w / 2, 150 + i * 34, `500 25px ${SERIF}`, '#1c1d1f', 258, 'center'));
  }],
  raabRight: [300, 210, (x, w, h) => {
    fill(x, '#77787a', w, h);
    ['In seiner Amtszeit erreichte er', '1955 die Unterzeichnung des', 'Österreichischen Staatsvertrages,', 'der Österreich wieder die volle', 'Freiheit brachte'].forEach((s, i) => line(x, s, w / 2, 44 + i * 35, `500 25px ${SERIF}`, '#1c1d1f', 262, 'center'));
  }],
} satisfies Record<string, [number, number, (x: Ctx, w: number, h: number) => void]>;
export type Print = keyof typeof SHEET;

/** the man of the pedestrian signal */
// Paths in the 70-unit signal cell, also evaluated directly on the lens.
export const signalStrokes = [
  [11, 35, 28, 35, 40],
  [6, 32, 42, 32, 61],
  [6, 38, 42, 38, 61],
  [5, 28, 27, 26, 42],
  [5, 42, 27, 44, 42],
] as const;
function figure(x: Ctx, w: number, h: number, color: string) {
  fill(x, '#101112', w, h);
  x.strokeStyle = x.fillStyle = color;
  x.lineCap = 'round';
  x.beginPath();
  x.arc(35, 15, 6, 0, 7);
  x.fill();
  const limb = (t: number, ...p: number[]) => {
    x.lineWidth = t;
    x.beginPath();
    x.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]);
    x.stroke();
  };
  for (const [width, ...path] of signalStrokes) limb(width, ...path);
}

function lens(x: Ctx, w: number, h: number, heart: string, rim: string) {
  const g = x.createRadialGradient(w / 2, h * 0.45, 2, w / 2, h / 2, w / 2);
  g.addColorStop(0, heart);
  g.addColorStop(1, rim);
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);
}

const W = 2048, H = 1024, GAP = 6;
// The four pieces of print on one bin must come into focus together.
// Their common bounding box is also a cell on the permanent sheet.
export const BIN = { binJoke: [6,6], family: [228,6], missed: [6,118], ash: [228,118], sticker: [360,118], binPhone: [6,230] };
export const BIN_W = 444, BIN_H = 302;
/** places on the sheet: x, y, w, h */
const PLACE = (() => {
  const out = {} as Record<Print, [number, number, number, number]>;
  for (const [key,[u,v]] of Object.entries(BIN)) {
    const name = key as keyof typeof BIN;
    out[name] = [u,v,SHEET[name][0],SHEET[name][1]];
  }
  let x = BIN_W + GAP, y = GAP, row = BIN_H;
  for (const [name, [w, h]] of (Object.entries(SHEET) as Array<[Print, [number, number, unknown]]>).sort((a, b) => b[1][1] - a[1][1])) {
    if (name in BIN) continue;
    if (x + w + GAP > W) {
      x = GAP;
      y += row + GAP * 2;
      row = 0;
    }
    out[name] = [x, y, w, h];
    x += w + GAP * 2;
    row = Math.max(row, h);
  }
  if (y + row + GAP > H) throw Error('The sheet of prints is too small');
  return out;
})();

/** u0, v0, u1, v1 of a print */
export function cellOf(name: Print): [number, number, number, number] {
  const [x, y, w, h] = PLACE[name];
  return [x / W, 1 - (y + h) / H, (x + w) / W, 1 - y / H];
}

export function impressionCell(name: Print): [number, number, number, number] {
  return name in BIN ? [0,1 - BIN_H/H, BIN_W/W,1] : cellOf(name);
}

let sheet: THREE.CanvasTexture | undefined;
export function printSheet(): THREE.CanvasTexture {
  if (sheet) return sheet;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const x = c.getContext('2d')!;
  for (const [name, [w, h, draw]] of Object.entries(SHEET) as Array<[Print, [number, number, (x: Ctx, w: number, h: number) => void]]>) {
    const [px, py] = PLACE[name];
    x.save();
    x.translate(px, py);
    x.beginPath();
    x.rect(0, 0, w, h);
    x.clip();
    draw(x, w, h);
    x.restore();
    // the border runs on, so that small copies stay clean
    x.drawImage(c, px, py, 1, h, px - GAP, py, GAP, h);
    x.drawImage(c, px + w - 1, py, 1, h, px + w, py, GAP, h);
    x.drawImage(c, px - GAP, py, w + GAP * 2, 1, px - GAP, py - GAP, w + GAP * 2, GAP);
    x.drawImage(c, px - GAP, py + h - 1, w + GAP * 2, 1, px - GAP, py + h, w + GAP * 2, GAP);
  }
  return (sheet = smooth(c, false));
}

const PW = 340, PH = 112;
/**
 * Enamel of the street name plates of the 1st district: dark blue with a notched white line and four screws
 * (reference/streets/items/street-sign/furn-1.jpg). All share it, the names stand on it as letters of their own.
 */
export function plateEnamel(): THREE.MeshStandardMaterial {
  const c = document.createElement('canvas');
  c.width = PW * 3;
  c.height = PH * 3;
  const x = c.getContext('2d')!;
  x.scale(3, 3);
  fill(x, '#1b2348', PW, PH);
  x.strokeStyle = '#f4f3ee';
  x.lineWidth = 3;
  const a = 9, n = 13;
  x.beginPath();
  x.moveTo(a + n, a);
  x.lineTo(PW - a - n, a);
  x.arc(PW - a, a, n, Math.PI, Math.PI / 2, true);
  x.lineTo(PW - a, PH - a - n);
  x.arc(PW - a, PH - a, n, -Math.PI / 2, Math.PI, true);
  x.lineTo(a + n, PH - a);
  x.arc(a, PH - a, n, 0, -Math.PI / 2, true);
  x.lineTo(a, a + n);
  x.arc(a, a, n, Math.PI / 2, 0, true);
  x.closePath();
  x.stroke();
  for (const px of [7, PW - 7]) for (const py of [7, PH - 7]) {
    x.fillStyle = '#c9ccd0';
    x.beginPath();
    x.arc(px, py, 2.6, 0, 7);
    x.fill();
    x.strokeStyle = '#6d7076';
    x.lineWidth = 0.7;
    x.beginPath();
    x.moveTo(px - 1.7, py - 0.9);
    x.lineTo(px + 1.7, py + 0.9);
    x.stroke();
  }
  return new THREE.MeshStandardMaterial({ map: smooth(c, false), roughness: 0.3 });
}
