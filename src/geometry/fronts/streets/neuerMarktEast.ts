import type { Pt2 } from '../../../types';
import { pilaster } from '../../heroes/eastKit';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { frame } from '../../heroes/palaceKit';
import { shield } from '../../landmarks/arkaden/house';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import { corner18, crown, dormer22, glaze, glazed, high, ledge, many, mosaic, oval, rails, shape, slope, strip, type Shape, type Shop } from './kaerntnerPieces';
import { garland } from './neuerMarktPieces';

/** The sides to Neuer Markt of the houses Kärntner Straße 14, 16, 18 and 22, in metres of their front as in kaerntnerPieces.ts. */

// ---- number 16: scratched plaster of 1950, eight panels of country people between the windows, traced from a photograph on a field 480 wide and 900 high

const RED = '#684d41', ROSE = '#826251', INK = '#46322b', OLIVE = '#a39071', STRAW = '#c0af8a', PALE = '#d4c8a9';
const T = shape, field: Shape = [RED, [[0, 0], [480, 0], [480, 900], [0, 900]]];
/** strokes of the scratching tool in the ground, slanting one way in each part of a panel; `k`: number of the panel */
const scratches = (k: number): Shape[] => many(30, (i) => { const x = 20 + ((i * 151 + k * 67) % 400), y = 40 + ((i * 233 + k * 119) % 740), a = ((i + k) % 3 - 1) * 26, h = 50 + ((i * 37) % 70); return strip(i % 4 ? ROSE : INK, x, y, Math.min(470, Math.max(10, x + a)), y + h, 7 + (i % 3) * 3); });
/** sheaf: straws from one point outwards */
const straws = (x: number, y: number, ends: Pt2[], w: number): Shape[] => ends.map(([u, v], i) => strip(i % 3 === 1 ? OLIVE : i % 3 ? PALE : STRAW, x, y, u, v, w));
const line = (c: string, w: number, s: string): Shape[] => { const o = s.split(' ').map((q) => q.split(',').map(Number)); return o.slice(1).map(([x, y], i) => strip(c, o[i][0], o[i][1], x, y, w)); };

/** woman with a jug */
const JUG = (): Shape[] => [
  field, ...scratches(1), T(OLIVE, '0,60 150,60 130,110 0,270'), T(STRAW, '0,110 110,100 70,130 0,150'), T(OLIVE, '350,50 480,80 480,205 415,195'), ...line(INK, 8, '360,90 480,110'), ...line(INK, 7, '390,140 480,150'),
  T(STRAW, '0,470 75,520 58,640 42,880 8,880 26,640'), T(OLIVE, '455,400 480,390 480,900 425,870 430,760 465,620 440,560'), T(OLIVE, '0,892 170,868 270,848 390,888 480,892 480,900 0,900'), T(OLIVE, '85,540 125,560 125,810 105,810'),
  T(INK, '170,690 440,690 400,900 250,850 200,870'), T(ROSE, '175,730 420,720 390,860 220,840'), T(OLIVE, '185,740 215,740 212,800 190,800'),
  T(PALE, '215,15 290,28 335,90 300,120 262,60 235,100 190,172 145,150 178,72'), oval(ROSE, 292, 92, 34, 46), T(PALE, '262,58 300,64 318,96 306,130 276,132 262,100'),
  T(ROSE, '165,190 262,148 335,180 340,295 200,315 160,255'), T(STRAW, '105,190 158,215 160,330 62,378 0,350 8,290'), T(OLIVE, '130,215 158,225 158,320 118,345'), T(STRAW, '298,150 352,190 432,330 462,352 385,342 335,290 340,220'),
  T(PALE, '128,462 240,435 296,350 352,354 392,450 432,640 440,702 332,742 232,722 160,728 138,600'), strip(STRAW, 190, 470, 275, 690, 22), strip(STRAW, 252, 460, 300, 600, 16), strip(OLIVE, 330, 400, 390, 690, 13), strip(STRAW, 150, 560, 175, 715, 14), ...line(INK, 9, '160,728 232,724 332,744 440,704'),
  T(ROSE, '95,385 170,330 300,325 440,345 440,375 290,362 210,400 110,430'), ...line(INK, 7, '58,378 160,335 300,322 440,345'), oval(ROSE, 210, 400, 62, 38, 14), oval(INK, 262, 402, 20, 28), oval(PALE, 266, 402, 12, 20), T(STRAW, '8,372 92,372 112,420 62,432'),
  ...line(PALE, 11, '0,272 60,190 195,40'), ...line(PALE, 9, '345,70 415,205 480,300'),
];
/** man with an ox, a small fir in front */
const OX = (): Shape[] => [
  field, ...scratches(2), T(OLIVE, '0,60 90,60 85,180 45,265 32,300 0,300'), ...line(INK, 7, '30,60 30,250'), ...line(PALE, 7, '46,20 46,270'), T(OLIVE, '320,10 480,20 480,85 430,90 400,40'), T(OLIVE, '452,250 480,205 480,900 462,700'), T(STRAW, '462,420 480,400 480,700 470,700'),
  T(OLIVE, '250,55 305,60 322,130 275,200 255,330 192,432 150,420 60,385 38,300 110,200 180,110'), T(PALE, '215,130 262,150 235,280 205,330 120,300 118,240 170,190'), T(STRAW, '250,60 300,64 315,130 268,190 240,130'),
  T(STRAW, '18,330 60,318 78,430 84,560 132,560 152,700 130,722 60,612 20,560 4,450'), ...line(RED, 7, '60,420 75,560 130,650'), T(OLIVE, '30,640 60,640 40,760 60,810 30,830 25,740'), oval(INK, 95, 610, 9, 9), ...line(PALE, 10, '182,105 235,45 330,15 430,12 470,36'), ...line(INK, 6, '188,120 240,62 330,30 425,26'),
  T(STRAW, '275,420 322,430 232,520 150,592 210,490'), T(ROSE, '135,560 235,520 240,700 170,740 150,650'), T(STRAW, '330,450 382,460 412,560 380,592 346,500'), T(ROSE, '370,580 430,570 440,700 420,760 390,700'), T(STRAW, '395,745 450,770 380,780'),
  T(PALE, '300,212 380,198 422,202 456,250 420,330 380,352 300,368 268,322 290,262'), strip(OLIVE, 330, 225, 300, 340, 12), strip(OLIVE, 400, 230, 370, 340, 12), T(ROSE, '385,340 400,385 250,425 210,430 225,400 330,365'), T(ROSE, '185,420 270,330 285,350 200,440'),
  T(PALE, '346,140 402,142 392,196 364,204 350,175'), T(OLIVE, '338,92 362,84 402,130 424,150 328,152'), T(INK, '335,140 425,146 420,156 330,154'),
  T(PALE, '296,528 325,535 345,692 255,692 270,600'), ...line(RED, 7, '300,640 300,690'), T(STRAW, '205,705 288,742 364,700 342,762 225,766'), T(OLIVE, '180,832 268,772 280,832 250,862'), T(STRAW, '300,762 392,762 372,832 312,832'), strip(PALE, 287, 690, 287, 885, 13), T(PALE, '40,892 130,866 270,868 330,890 480,860 480,900 40,900'),
];
/** sower on the furrows */
const SOWER = (): Shape[] => [
  field, ...scratches(3), T(OLIVE, '0,30 110,40 90,90 0,100'), T(OLIVE, '0,92 90,112 200,150 170,182 60,150 0,120'), ...line(PALE, 13, '0,108 70,140 165,205'), T(STRAW, '0,170 30,182 52,300 40,452 80,492 0,500'), T(OLIVE, '380,80 480,95 480,160 410,150'), T(OLIVE, '390,30 480,40 480,70 400,60'), T(OLIVE, '460,480 480,470 480,700 455,680'),
  T(OLIVE, '0,652 122,540 62,680 0,772'), T(OLIVE, '140,822 292,650 272,752 180,832'), T(STRAW, '230,852 332,730 346,782 300,862'), T(ROSE, '0,520 130,490 125,530 0,560'), T(STRAW, '80,892 130,850 250,870 300,892 480,860 480,900 80,900'),
  ...line(PALE, 12, '170,205 135,300 48,392 88,492 160,480'), ...line(PALE, 12, '345,40 472,392 428,432 436,582'),
  T(INK, '170,585 210,560 160,700 150,760 100,760'), T(ROSE, '360,590 395,470 415,620 395,740 370,740'),
  T(PALE, '232,190 262,178 372,174 402,212 422,350 392,372 372,282 302,372 262,330'), T(ROSE, '236,200 262,190 296,300 330,300 360,200 372,240 330,350 282,372 215,360 225,280'), T(STRAW, '215,202 246,180 242,252 212,322 168,296'), T(OLIVE, '372,300 420,300 425,352 395,370'),
  T(ROSE, '170,312 212,322 102,412 122,440 190,382 202,402 130,452 58,442 58,400'), ...line(PALE, 7, '245,190 270,300 300,350'), ...line(PALE, 7, '365,190 330,310 290,370'),
  T(STRAW, '240,372 332,446 362,592 330,602 286,470 260,442 200,572 130,582 170,482'), strip(OLIVE, 235, 420, 160, 565, 16), T(STRAW, '130,602 170,592 140,682 112,742 94,742'), T(PALE, '345,610 362,610 380,760 365,770'), T(ROSE, '75,760 130,755 110,820 60,830'),
  T(PALE, '258,90 312,90 306,150 285,168 262,150'), T(OLIVE, '245,52 290,28 322,55 345,88 230,92'), T(INK, '228,84 346,82 340,96 236,98'), strip(PALE, 270, 530, 388, 892, 18), strip(INK, 284, 530, 400, 880, 6),
];
/** woman seen from behind, sheaves on both sides */
const SHEAVES = (): Shape[] => [
  field, ...scratches(4), T(OLIVE, '0,30 200,35 160,80 0,85'), T(OLIVE, '380,60 480,70 480,120 390,110'), ...straws(140, 290, [[0, 340], [0, 372], [0, 408], [0, 445], [10, 480], [40, 505], [70, 520], [95, 545], [112, 565]], 15), ...straws(20, 100, [[0, 240], [30, 230], [60, 210], [85, 190]], 9),
  ...straws(340, 175, [[480, 160], [480, 190], [480, 225]], 16), ...straws(370, 235, [[480, 280], [480, 330], [480, 385], [470, 440], [445, 480], [420, 510]], 15),
  T(OLIVE, '430,530 480,530 480,740 442,740'), T(STRAW, '110,870 230,800 262,850 262,880 240,892 100,892'), T(STRAW, '290,872 480,862 480,890 290,890'), ...line(PALE, 13, '62,510 12,642 0,800'),
  T(ROSE, '232,360 420,360 400,860 200,860 170,700'), T(OLIVE, '138,332 212,332 202,560 150,592 112,660 112,752 70,742 90,602 128,570'), strip(PALE, 192, 500, 190, 600, 10), strip(PALE, 190, 600, 128, 742, 16),
  T(INK, '275,370 420,480 420,860 270,840'), T(PALE, '302,372 352,372 402,482 412,842 362,862 332,822 270,822 262,482'), ...line(RED, 8, '300,440 312,820'), ...line(OLIVE, 12, '335,420 345,830'), ...line(RED, 9, '362,430 378,860'),
  T(STRAW, '176,150 240,126 312,146 352,282 290,312 240,292 152,312 150,182'), T(OLIVE, '205,150 235,145 180,290 160,290'), strip(PALE, 292, 205, 200, 298, 13), T(PALE, '150,180 146,242 72,278 110,212'), T(OLIVE, '312,152 362,300 382,372 292,342 290,262'), ...line(INK, 8, '148,312 240,300 290,340 385,372'), oval(PALE, 240, 410, 20, 22),
  oval(INK, 275, 72, 44, 50), T(OLIVE, '245,60 270,25 310,40 300,70 262,90'), T(PALE, '200,92 232,86 242,122 206,124'), ...line(PALE, 11, '0,272 62,190 228,28'), ...line(PALE, 9, '345,40 385,150 440,250'),
];
/** mower with a scythe */
const MOWER = (): Shape[] => [
  field, ...scratches(5), T(OLIVE, '0,60 130,90 60,185 0,170'), T(OLIVE, '420,40 480,40 480,120 440,110'), T(STRAW, '130,182 170,92 242,122 200,162'), ...straws(40, 185, [[0, 210], [0, 240], [20, 260], [48, 262], [72, 250]], 13),
  ...straws(90, 410, [[0, 470], [0, 520], [0, 570], [10, 610], [42, 640], [60, 720], [78, 770], [100, 760], [122, 745], [145, 735], [168, 725], [190, 715], [205, 690]], 16), T(PALE, '0,420 90,402 172,470 120,500 0,500'),
  ...straws(430, 390, [[385, 480], [370, 560], [395, 700], [412, 770], [430, 780], [448, 786], [466, 790], [476, 780]], 14), T(STRAW, '440,352 480,340 480,480 420,480'), T(OLIVE, '262,862 342,802 480,792 480,870 330,880'), ...line(PALE, 12, '20,880 80,884'), ...line(OLIVE, 9, '320,690 420,684 480,700'),
  T(OLIVE, '215,332 292,352 322,402 290,442 198,432'), T(STRAW, '240,452 282,462 286,602 270,682 200,762 214,682 254,622'), T(INK, '290,440 340,400 330,640 260,770 250,830 220,780 280,690'), T(ROSE, '200,762 252,700 262,860 205,800'),
  T(STRAW, '178,192 332,150 402,180 432,232 422,292 382,386 350,372 330,372 290,332 214,322 242,252 168,262'), strip(OLIVE, 300, 170, 250, 300, 16), strip(OLIVE, 395, 215, 350, 330, 16), T(PALE, '390,300 418,295 384,384 356,376'), ...line(INK, 8, '212,326 290,342 332,384'),
  T(ROSE, '150,232 222,302 62,382 18,372 70,292'), T(PALE, '110,380 165,380 150,402 118,402'), T(PALE, '340,135 402,132 382,162 350,158'), T(OLIVE, '346,82 392,58 412,130 378,120 340,138'), T(INK, '335,128 415,122 412,134 338,142'),
  ...line(PALE, 10, '0,332 100,212 302,108 342,18'), ...line(PALE, 9, '408,28 480,222'), ...line(PALE, 12, '60,392 230,512'), ...line(PALE, 14, '222,560 232,642 80,892'), ...line(PALE, 12, '350,602 480,692'),
];
/** woman who picks apples, the basket beside her */
const APPLES = (): Shape[] => [
  field, ...scratches(6), ...many(16, (i): Shape => oval(i % 3 ? OLIVE : PALE, 14 + ((i * 53) % 150), 60 + ((i * 37) % 90), 17, 11, 6)), T(OLIVE, '0,192 60,190 96,292 82,552 0,552'), ...line(RED, 11, '40,200 48,400'), ...line(STRAW, 13, '18,420 18,490'),
  ...line(PALE, 10, '56,150 100,282 182,240 150,120'), ...line(PALE, 11, '96,282 84,552'), T(STRAW, '138,262 162,262 162,360 138,360'), T(PALE, '440,362 480,352 480,490 442,482'), T(STRAW, '0,770 20,765 24,860 0,860'), T(PALE, '462,600 480,590 480,650 470,640'),
  ...line(OLIVE, 9, '10,572 110,570'), ...many(6, (i): Shape => oval(i % 2 ? STRAW : PALE, 30 + ((i * 41) % 80), 598 + (i % 3) * 14, 13, 12, 7)), T(INK, '8,632 118,634 110,735 50,735'), ...line(PALE, 11, '8,632 52,732 110,732'), ...line(OLIVE, 9, '8,632 118,636'),
  T(ROSE, '350,350 400,380 420,640 420,780 140,780 145,630 330,520'), T(PALE, '276,300 342,352 372,362 332,502 240,632 138,626 150,520'), T(OLIVE, '160,530 235,520 215,628 145,622'), ...line(STRAW, 13, '330,370 250,470 200,520'), ...line(INK, 8, '138,630 240,638 334,506'),
  ...line(PALE, 8, '264,612 268,752'), ...line(STRAW, 13, '294,592 300,760'), ...line(PALE, 9, '372,372 372,540 414,642 420,772'), T(STRAW, '134,642 154,642 152,792 134,792'), T(ROSE, '95,815 150,770 185,810 170,830'), T(ROSE, '370,800 400,770 420,840 380,850'),
  T(PALE, '215,822 352,820 332,872 250,862'), T(STRAW, '60,872 250,868 480,880 480,900 60,900'),
  T(ROSE, '280,190 330,200 380,320 300,300 255,230'), T(OLIVE, '190,152 252,262 200,252'), T(PALE, '228,120 256,152 292,232 270,292 240,202'), T(STRAW, '310,200 432,170 452,242 402,286 272,292 300,250'), strip(OLIVE, 420, 195, 330, 265, 14), ...line(INK, 7, '272,294 402,290 450,262'),
  T(ROSE, '150,95 225,90 300,180 270,190 210,140'), T(PALE, '378,60 412,58 418,120 400,172 372,150 366,110'), T(INK, '380,40 432,58 442,152 415,150 410,90'), T(OLIVE, '425,50 445,70 446,140 430,130'),
  ...line(PALE, 12, '150,100 215,332 140,512'), ...line(PALE, 9, '250,85 312,160 350,30'), ...line(PALE, 9, '430,28 476,182 418,382'),
];
/** man with a hat who carves, a log at his feet */
const CARVER = (): Shape[] => [
  field, ...scratches(7), T(OLIVE, '0,172 52,150 32,332 22,482 0,522'), T(OLIVE, '100,30 230,30 190,130 140,110'), T(OLIVE, '420,40 480,40 480,130 440,120'), strip(STRAW, 76, 40, 75, 540, 17), ...line(OLIVE, 10, '0,40 78,70'), ...line(PALE, 11, '130,110 146,262'), ...line(OLIVE, 8, '75,520 10,545'), T(PALE, '28,540 66,540 62,662 34,662'),
  T(STRAW, '180,692 292,560 292,642 200,742 150,792'), strip(RED, 190, 700, 292, 610, 10), strip(PALE, 170, 760, 292, 665, 14), oval(PALE, 190, 772, 40, 40, 14), oval(OLIVE, 190, 772, 27, 27, 12), oval(OLIVE, 32, 822, 46, 46, 14), T(STRAW, '160,872 302,822 292,872'), ...line(PALE, 9, '80,850 160,790'),
  T(ROSE, '310,170 420,190 450,310 430,450 330,440 250,380 300,280'), T(PALE, '230,172 292,150 332,192 322,252 230,282 200,372 164,382 164,322 200,222'), T(OLIVE, '262,180 310,195 305,240 250,255'), T(ROSE, '200,342 340,262 372,292 240,362 205,380'), T(STRAW, '372,320 382,340 242,402 142,532 130,522 220,380 280,332'), ...line(PALE, 6, '395,210 395,380'), ...line(PALE, 6, '360,300 460,310'),
  T(STRAW, '110,560 140,560 112,682 94,682'), T(ROSE, '80,690 130,700 60,790 5,790 40,740'), T(PALE, '290,408 362,462 350,592 330,602 302,522'), T(ROSE, '370,470 440,470 420,700 370,700'), T(PALE, '330,642 372,662 346,742 362,862 340,862'),
  T(PALE, '290,98 332,98 330,150 310,162 292,140'), T(INK, '268,82 300,48 345,50 362,84 330,100'), ...line(PALE, 12, '228,78 94,362 106,562'), ...line(PALE, 13, '378,58 425,150 480,262'), strip(PALE, 296, 430, 322, 802, 20), T(OLIVE, '432,560 480,520 480,700 440,690'),
];
/** shepherd with a flute, two lambs */
const LAMBS = (): Shape[] => [
  field, ...scratches(8), T(OLIVE, '0,90 60,100 20,190 0,190'), T(OLIVE, '300,60 480,50 480,252 400,192 340,130'), ...line(RED, 8, '300,100 410,180 480,130'), strip(PALE, 400, 60, 388, 200, 15), ...line(PALE, 12, '385,200 480,262'), T(OLIVE, '410,280 480,280 480,400 460,400'), T(OLIVE, '0,480 30,520 28,740 0,740'), T(PALE, '35,732 75,742 42,752'),
  ...line(PALE, 12, '92,32 18,192'), ...line(PALE, 12, '0,382 50,502 34,742'), ...line(PALE, 17, '258,38 480,422'),
  T(ROSE, '50,192 150,140 262,162 322,262 392,290 402,330 300,302 200,302 60,372 24,312'), T(PALE, '110,280 210,232 220,248 120,296'), T(PALE, '135,142 175,142 160,210 145,175'), strip(PALE, 188, 138, 275, 285, 8), T(PALE, '150,82 202,88 182,150 142,132'), T(INK, '142,62 172,38 222,46 236,88 196,94 146,86'),
  T(PALE, '60,372 240,322 302,310 282,362 312,442 382,512 300,512 270,372 122,392'), T(ROSE, '310,330 420,440 440,520 380,500 320,420'), T(OLIVE, '260,440 360,480 380,515 290,505'), T(OLIVE, '430,470 480,500 480,540 440,520'), T(PALE, '395,470 425,482 400,512'),
  T(STRAW, '50,380 110,365 126,402 100,432 190,422 250,442 272,492 250,602 234,602 230,512 190,512 130,522 80,632 64,632 95,532 54,492'), ...line(RED, 6, '78,392 104,410'), T(PALE, '110,440 190,428 245,450 190,470'),
  T(PALE, '330,562 382,530 416,552 416,662 360,702 290,692 240,712 130,742 114,682 150,632 250,602 340,632 372,602 320,592'), T(STRAW, '150,680 280,660 230,705 140,730'), ...line(RED, 6, '350,560 372,574'), ...line(STRAW, 10, '330,702 420,730'),
  T(OLIVE, '430,552 462,600 480,692 452,640'), T(STRAW, '0,812 152,812 152,852 0,856'), T(OLIVE, '210,822 330,830 330,858 210,850'), T(STRAW, '388,832 480,828 480,860 388,860'), ...line(PALE, 9, '190,786 290,808'),
];
/** forester with a gun, a dog before him; round the corner */
const FORESTER = (): Shape[] => [
  field, ...scratches(9), T(OLIVE, '8,38 70,38 98,92 140,60 160,40 182,40 192,90 150,115 60,112 20,80'), T(STRAW, '10,142 100,150 185,180 150,215 60,205 12,170'), T(OLIVE, '20,215 90,210 80,245 25,245'), strip(PALE, 98, 40, 108, 210, 9), T(PALE, '104,205 114,205 118,262 150,270 80,274'), T(STRAW, '180,40 205,40 192,165'), T(OLIVE, '205,40 245,40 205,140'),
  T(OLIVE, '10,285 80,285 135,310 80,330 10,330'), T(PALE, '20,375 80,365 78,470 32,545'), ...line(PALE, 10, '20,370 130,318 132,600 50,860'), T(OLIVE, '70,620 128,620 118,650 75,650'), T(OLIVE, '432,95 475,105 480,300 480,640 455,500'), ...line(PALE, 9, '430,80 455,440 480,650'), T(PALE, '435,510 465,480 460,510 440,530'),
  T(ROSE, '180,280 250,180 330,170 410,185 430,410 430,560 340,400 230,410 160,350'), ...line(PALE, 7, '225,240 280,232'), ...line(PALE, 8, '175,300 230,245 262,180'), T(OLIVE, '330,190 400,178 345,300 290,290'), ...line(PALE, 6, '335,300 215,370'),
  T(PALE, '240,400 300,398 350,470 378,588 345,580 290,425 230,470 210,460'), ...line(PALE, 13, '440,55 385,165 300,290'), ...line(PALE, 9, '215,365 135,420 40,600'), T(PALE, '295,160 330,170 312,212 300,205'), T(STRAW, '282,92 345,95 345,140 315,162 282,150'), T(OLIVE, '272,72 290,30 312,62 370,90 330,96 270,92'),
  T(PALE, '185,510 202,520 195,620 160,622'), T(STRAW, '165,625 190,630 188,760 165,760'), T(PALE, '150,790 200,765 195,785 130,830 118,820'),
  T(INK, '200,500 250,500 260,640 250,700 215,680'), ...line(PALE, 10, '200,505 200,620 215,690 250,718'), T(PALE, '185,455 262,505 284,535 235,520'), ...line(PALE, 7, '235,540 240,640 330,602 440,618'), T(PALE, '405,605 440,612 430,690'), T(STRAW, '252,702 272,700 262,800 226,880 215,880 245,780'), ...line(PALE, 9, '310,712 345,680 375,690 390,725 455,738'), T(STRAW, '338,745 385,735 360,778 330,772'), ...line(STRAW, 10, '445,750 420,880'),
  T(OLIVE, '20,885 200,880 220,900 20,900'), T(STRAW, '335,865 362,862 360,900 300,900'),
];
/** a hand reaches into a tree; the lower half of this panel is hidden in every photo and stays a plain ground */
const BRANCH = (): Shape[] => [
  field, ...scratches(10), T(OLIVE, '10,10 28,10 36,175 18,175'), T(OLIVE, '40,350 80,350 95,900 40,900'), ...line(PALE, 11, '40,20 60,90 105,140 108,255'), T(STRAW, '155,20 200,20 180,150 170,330 190,900 155,900 160,330'), ...line(PALE, 8, '110,330 122,900'), T(STRAW, '195,25 270,25 285,145 190,120'),
  T(ROSE, '110,50 135,40 140,110 200,150 330,200 330,245 190,200 120,120'), ...line(PALE, 7, '160,150 310,205'), T(ROSE, '340,40 480,40 480,190 350,180'), T(PALE, '305,20 332,20 325,130 350,215 310,180'), T(PALE, '350,200 400,205 340,330 290,470 240,475 290,320'), T(STRAW, '395,205 480,195 480,260 400,300 330,400 350,310'), T(OLIVE, '240,475 300,470 260,900 200,900'),
  ...line(PALE, 7, '65,225 95,265 155,305'), oval(STRAW, 70, 215, 24, 12, 6), oval(STRAW, 95, 285, 18, 10, 6), T(STRAW, '330,560 480,470 480,900 360,900'),
];
function graffito(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, list: Shape[], from = 0, to = 480): void {
  const w = (x1 - x0) / (to - from), h = (y1 - y0) / 900, cut = list.map(([c, o]): Shape => [c, o.map(([x, y]): Pt2 => [Math.max(from, Math.min(to, x)), y])]);
  p.box(OLIVE, x0, x1, y0, y1, 0, z - 0.004); mosaic(p, cut, [], [0, 900], 15, (x, y) => [x0 + (x - from) * w, y1 - y * h, z]);
}
/** dark window between the panels, over an apron of flutes */
function recess16(p: Part, x0: number, x1: number, y0: number, y1: number, lights: number): void {
  const wood: Mat = 'sash#2b2320', c = (x0 + x1) / 2, w = x1 - x0, sill = y0 + 1.02;
  p.box('#a6916a', x0, x1, y0, sill, 0, 0.03); p.detail(0.08, () => { const n = Math.round(w / 0.13); for (let i = 0; i < n; i++) { const x = x0 + ((i + 0.5) * w) / n; p.box('#b39e76', x - 0.036, x + 0.036, y0 + 0.02, sill - 0.05, 0.03, 0.055); } });
  p.pane({ x: c, w, lo: sill, hi: y1 }, 0.004, wood, lights, 0, 0.07, '#39444a'); p.box(wood, x0, x1, sill + 0.98, sill + 1.2, 0, 0.055); p.box('#4a3a33', x0, x1, sill - 0.04, sill, 0, 0.13, true); p.detail(0.08, () => p.box('#2a1b17', x0, x1, sill + 1.08, sill + 1.1, 0.055, 0.062));
}
const MINT16: Mat = '#ccd2c8', EDGE16: Mat = '#d6d9d0', FLOORS16: Pt2[] = [[8.85, 11.2], [13.1, 15.3], [17.3, 19.2], [21.4, 23.3], [24.8, 26.45]], TUMI: Shop = { kind: 'luxury', from: 0, width: 8, seed: 0.41 };
/** iron tray for flowers under a broad window */
function tray16(p: Part, x: number, y: number): void {
  const m: Mat = 'iron#6d6860', w = 1.18, d = 0.46;
  stamp(p, 'nm16tray', x, y, 0, (q) => {
    for (const v of [0, -0.2]) { q.box(m, -w, w, v - 0.02, v + 0.015, d - 0.03, d, true); for (const s of [-1, 1]) q.box(m, s * w - 0.015, s * w + 0.015, v - 0.02, v + 0.015, 0, d, true); }
    for (let i = 0; i < 5; i++) q.box(m, -w, w, 0, 0.012, 0.05 + i * 0.09, 0.065 + i * 0.09, true);
    for (let i = 0; i < 4; i++) { const a = -w + (i * w) / 2, b = a + w / 2; q.limb(m, [a, i % 2 ? -0.2 : 0, d - 0.015], [b, i % 2 ? 0 : -0.2, d - 0.015], 0.012, 0.012, 4); }
    for (const s of [-0.62, 0.62]) q.limb(m, [s * w, -0.2, d], [s * w, -0.42, 0], 0.014, 0.014, 4); q.limb(m, [-w, 0.24, 0.05], [w, 0.24, 0.05], 0.012, 0.012, 4);
  });
}
function storeys16(p: Part, x0: number, x1: number, slim: number[], broad: number): void {
  const wins = FLOORS16.flatMap(([lo, hi]) => [...slim.map((x): Win => ({ x, w: 1.0, lo, hi })), { x: broad, w: 2.05, lo, hi }]);
  high(p, MINT16, x0, x1, 6.98, 27.6, wins, 0.24);
  for (const o of wins) {
    const wide = o.w > 1.5; p.casement(o, -0.2, 'sash#e2e4e1', wide ? 2 : 1);
    if (wide) { p.detail(0.1, () => { for (const s of [-0.5, 0.5]) p.box('sash#e2e4e1', o.x + s - 0.03, o.x + s + 0.03, o.lo + 0.1, o.lo + (o.hi - o.lo) * 0.64, -0.2, -0.13); }); tray16(p, o.x, o.lo - 0.12); }
    frame(p, EDGE16, o.x - o.w / 2 - 0.12, o.x + o.w / 2 + 0.12, o.lo - 0.02, o.hi + 0.13, 0, 0.12, 0.03); p.box('metal#7d8482', o.x - o.w / 2 - 0.08, o.x + o.w / 2 + 0.08, o.lo - 0.05, o.lo, -0.1, 0.09, true);
  }
}
const LEDGES16: Pt2[][] = [[[0, 7.0], [0.3, 7.02], [0.34, 7.08], [0.34, 7.3], [0, 7.36]], [[0, 7.9], [0.12, 7.94], [0.2, 8.02], [0.2, 8.14], [0, 8.2]], [[0, 20.86], [0.08, 20.9], [0.08, 21.05], [0, 21.1]], [[0, 23.92], [0.08, 23.95], [0.5, 24.05], [0.5, 24.24], [0, 24.32]], [[0, 27.0], [0.06, 27.05], [0.36, 27.3], [0.4, 27.55], [0, 27.62]]];

/** number 16 to Neuer Markt: plain pale green wall over the panels, shops between white piers */
export function market16(p: Part): void {
  const L = 22, S: Pt2 = [3.78, 6.99], slim = [2.2, 5.0, 7.9, 10.6, 13.3, 16.1]; storeys16(p, 0, L, slim, 19.9);
  for (const o of LEDGES16) p.run([[0, 0], [L, 0]], o, EDGE16); p.box('metal#8b9290', 0, L + 0.42, 27.6, 27.64, 0, 0.44);
  const ends = [0.25, ...slim.flatMap((x) => [x - 0.52, x + 0.52]), 18.95, 20.75, L], show = [JUG, OX, SOWER, SHEAVES, MOWER, APPLES, CARVER]; p.box(EDGE16, 0, 0.25, 3.3, 7, 0, 0.05);
  show.forEach((f, i) => graffito(p, ends[i * 2], ends[i * 2 + 1], ...S, 0.13, f())); graffito(p, 20.75, L + 0.126, ...S, 0.13, LAMBS());
  for (const x of slim) recess16(p, x - 0.52, x + 0.52, ...S, 1); recess16(p, 18.95, 20.75, ...S, 2);
  // below: white stone, the restaurant in olive frames on the left, the shop for bags at the corner
  const white: Mat = '#d9d8d2', green: Mat = 'metal#59603f', inn: Shop = { kind: 'restaurant', from: 0.6, width: 16, seed: 0.33 }; p.box(white, 0, L, 3.28, 3.78, 0, 0.1);
  let x = 0; const gaps: Pt2[] = [[0.7, 3.7], [4.2, 7.2], [7.7, 10.7], [11.2, 14.2], [14.7, 17.3], [17.95, 21.05]];
  gaps.forEach(([a, b], i) => {
    p.box(white, x, a, -0.5, 3.28, 0, 0.1); x = b; const last = i === 5;
    if (last) { p.box('#8d1f24', a, b, 2.72, 3.28, 0.02, 0.09); glazed(p, TUMI, a, b, 0.05, 2.72, 0.03, 'metal#3a2022', 3, [0]); p.box('#c22a2c', b - 1.15, b + 0.02, 2.62, 3.12, 0.1, 0.2); p.text('#f1efea', 'TUMI', b - 0.56, 2.76, 0.23, 0.205, 0, 6.2); }
    else { p.box(green, a, b, 2.75, 3.28, 0.02, 0.09); glazed(p, inn, a, b, 0.05, 2.75, 0.03, green, 3, i === 2 ? [1] : [], 0.07); if (i % 2 === 0) p.text('metal#cfc79e', 'NEUER MARKT', (a + b) / 2, 2.92, 0.2, 0.095, 0.01, 6.8, true); }
  });
  p.box(white, x, L, -0.5, 3.28, 0, 0.1);
  roof16n(p);
}
/** its tiles and the three flat-topped rooms in them */
function roof16n(p: Part): void {
  const tile: Mat = '#7d4f40', dark: Mat = 'metal#4c4a46', [y0, z0, y1, z1] = [27.62, 0.26, 29.95, -2.62], at = (y: number) => z0 + ((z1 - z0) * (y - y0)) / (y1 - y0);
  p.quad(tile, [2.3, y0, z0], [16.7, y0, z0], [16.7, y1, z1], [2.3, y1, z1]); p.detail(0.1, () => { for (let k = 1; k < 11; k++) { const y = y0 + ((y1 - y0) * k) / 11; p.box('#6b4336', 2.3, 16.7, y, y + 0.03, at(y) - 0.03, at(y) + 0.015); } });
  for (const [x, w, n] of [[5.5, 2.6, 2], [10.4, 4.6, 4], [15.0, 2.9, 2]]) {
    const [a, b, z] = [x - w / 2, x + w / 2, -0.55]; p.box(dark, a, b, 28.05, 30.05, -2.7, z); p.box('metal#6f8a80', a - 0.28, b + 0.28, 30.05, 30.2, -2.7, z + 0.42, true); p.box('#70503f', a + 0.1, b - 0.1, 28.35, 29.95, z, z + 0.03);
    for (let i = 0; i < n; i++) p.pane({ x: a + ((i + 0.5) * w) / n, w: w / n - 0.34, lo: 28.45, hi: 29.85 }, z + 0.03, 'sash#d9dad7', 2, 1, 0.06);
  }
}
/** its short side to the south: one broad window in every storey, the panels go on round the corner */
export function side16n(p: Part): void {
  const L = 4.8, S: Pt2 = [3.78, 6.99]; storeys16(p, 0, L, [], 2.35);
  for (const o of LEDGES16) p.run([[0, 0], [L, 0]], o, EDGE16); p.box('metal#8b9290', 0, L, 27.6, 27.64, 0, 0.44);
  graffito(p, 0, 1.5, ...S, 0.13, FORESTER()); recess16(p, 1.5, 3.45, ...S, 2); graffito(p, 3.45, L, ...S, 0.13, BRANCH());
  const white: Mat = '#d9d8d2'; p.box(white, 0, L, 3.28, 3.78, 0, 0.1); p.box(white, 0, 1.55, -0.5, 3.28, 0, 0.1); p.box(white, 4.4, L, -0.5, 3.28, 0, 0.1);
  p.box('#8d1f24', 1.55, 4.4, 2.72, 3.28, 0.02, 0.09); glazed(p, TUMI, 1.55, 4.4, 0.05, 2.72, 0.03, 'metal#3a2022', 3); p.box('#c22a2c', 1.6, 2.75, 2.62, 3.12, 0.1, 0.2); p.text('#f1efea', 'TUMI', 2.17, 2.76, 0.23, 0.205, 0, 6.2);
}

// ---- number 14: four square pillars with flutes carry a balcony of stone

export const PILLARS14 = [5.85, 9.2, 12.6, 15.85];
export function market14n(p: Part): void {
  const m: Mat = '#d6d4ce', L = 22, [a, b, d] = [4.95, 16.75, 0.95], dark: Mat = 'metal#2f3231', shop: Shop = { kind: 'generic', from: 0, width: 22, seed: 0.62 };
  for (const x of PILLARS14) {
    const w = 0.61; p.box(m, x - w, x + w, -0.5, 6.75, 0, 0.8); p.box(m, x - w - 0.07, x + w + 0.07, -0.5, 0.35, 0, 0.87);
    p.detail(0.12, () => { for (let i = 0; i < 6; i++) { const u = x - w + 0.14 + (i * (2 * w - 0.28)) / 5; p.box('#c3c1ba', u - 0.035, u + 0.035, 0.45, 6.5, 0.8, 0.803); } for (let i = 0; i < 6; i++) { const u = x - w + 0.24 + (i * (2 * w - 0.28)) / 5; if (i < 5) p.box(m, u - 0.05, u + 0.05, 0.45, 6.5, 0.8, 0.83); } });
    for (const [y, o] of [[6.62, 0.05], [6.72, 0.1], [6.9, 0.17]]) p.box(m, x - w - o, x + w + o, y, y + 0.17, 0, 0.8 + o);
  }
  p.box(m, a, b, 7.05, 7.4, 0, 0.88); ledge(p, m, a, b, 0.88, [[0, 7.35], [0.05, 7.38], [0.05, 7.55], [0.14, 7.62], [0.24, 7.78], [0.24, 7.92], [0, 7.98]]); p.box(m, a, b, 7.4, 7.96, 0, 0.88, true);
  // balustrade: posts over the pillars
  const posts = [a + 0.18, ...PILLARS14.slice(1, 3), b - 0.18]; posts.forEach((x, i) => { p.box(m, x - 0.2, x + 0.2, 7.96, 8.86, d - 0.28, d + 0.06); p.box(m, x - 0.24, x + 0.24, 8.8, 8.92, d - 0.32, d + 0.1); if (i) rails(p, m, posts[i - 1] + 0.2, x - 0.2, 7.96, 0.86, d - 0.11, 0.3, 0.2); });
  for (const x of [a + 0.13, b - 0.13]) p.box(m, x - 0.1, x + 0.1, 7.96, 8.8, 0, d - 0.2);
  // shop: glass from pier to pier, a stone band over it
  let x = 0; for (const [u, v, n] of [[0.75, 3.05, 2], [6.55, 8.5, 2], [9.9, 11.9, 2], [13.3, 15.15, 2], [16.95, 19.5, 2]]) { p.box('#cbc9c2', x, u, -0.5, 3.45, 0, 0.05); glazed(p, shop, u, v, 0.05, 3.45, 0.02, dark, n, u === 9.9 ? [0, 1] : [], 0.06); x = v; } p.box('#cbc9c2', x, L, -0.5, 3.45, 0, 0.05); p.box('#d2d0c9', 0, L, 3.45, 3.72, 0, 0.09); p.box('#d2d0c9', 0, L, 4.36, 4.46, 0, 0.09);
  crown(p, m, 0, a - 0.05, 7.0, 7.3, 0, 0.3); crown(p, m, b + 0.05, L, 7.0, 7.3, 0, 0.3);
}

// ---- number 18, Hotel Europa: seven storeys of single windows with small rails, two storeys of glass on top

const ROSE18: Mat = '#c0b8b4', STEEL18: Mat = 'metal#262c33', TEAL: Mat = 'glass#48596a';
/** drawn from the short edge at the corner, which begins 21.4 m along the front */
export function market18(p: Part): void {
  const g = new Part(), L = 21.28, xs = [2.4, 5.5, 8.7, 11.9, 15.1, 18.2], wins = [...many7().flatMap(([lo, hi]) => xs.map((x): Win => ({ x, w: 1.02, lo, hi })))];
  high(g, ROSE18, 0, L, 7.3, 27.45, wins, 0.24); glaze(g, 'sash#c9cbcb', wins, 1, 0, 0.18);
  for (const o of wins) { g.railing('metal#6f7574', o.x - 0.5, o.x + 0.5, o.lo + 0.02, 0.42, 0.05, 0.25, 0.02); g.box('metal#6f7574', o.x - 0.5, o.x + 0.5, o.lo + 0.2, o.lo + 0.22, 0.04, 0.06); g.box('sash#dfe0de', o.x + 0.42, o.x + 0.5, o.lo, o.hi, -0.2, -0.06); }
  g.run([[0, 0], [L, 0]], [[0, 24.8], [0.1, 24.86], [0.16, 24.96], [0.16, 25.04], [0, 25.1]], ROSE18); g.run([[0, 0], [L, 0]], [[0, 27.4], [0.1, 27.45], [0.3, 27.56], [0.34, 27.8], [-0.4, 27.84]], ROSE18);
  // stone and glass between the pavilion and the first row of windows
  g.flat('#8d9190', 0, L, 3.35, 7.3, 0); g.box('#9da09f', 0, L, 7.18, 7.36, 0, 0.06); for (const x of xs) { g.pane({ x, w: 2.3, lo: 4.4, hi: 6.5 }, 0.01, 'sash#4a4d4e', 3, 0, 0.06); for (const y of [4.62, 4.78, 4.94]) g.box('metal#a3a7a7', x - 1.15, x + 1.15, y, y + 0.03, 0.07, 0.1); }
  g.detail(0.08, () => { for (const y of [3.95, 6.72]) g.box('#777b7a', 0, L, y, y + 0.02, 0, 0.004); });
  // the end wall towards the corner strip
  g.quad(ROSE18, [L, 7.3, 0], [L, 7.3, -0.75], [L, 27.45, -0.75], [L, 27.45, 0], 0.85); g.quad('#8d9190', [L, 3.3, 0], [L, 3.3, -0.75], [L, 7.3, -0.75], [L, 7.3, 0], 0.85);
  p.add(g, -21.4, 0, 0.66);
  const q = new Part(); corner18(q, 1.62); p.add(q, -0.02, 0, 0); p.box(ROSE18, -0.02, 1.6, 25, 27.8, -0.6, -0.05);
  attic18(p);
}
const many7 = (): Pt2[] => [...Array.from({ length: 6 }, (_, i): Pt2 => [7.72 + i * 2.95, 9.78 + i * 2.95]), [25.45, 27.1]];
/** two storeys of dark steel and glass with blinds, each behind a rail of glass */
function attic18(p: Part): void {
  const side = (a: Pt2, b: Pt2, draw: (q: Part, l: number) => void) => p.on([a[0] - 21.4, a[1]], [b[0] - 21.4, b[1]], draw);
  const rail = (y: number) => (q: Part, l: number) => { q.box(STEEL18, 0, l, y - 0.12, y + 0.1, -0.08, 0.03, true); q.box(TEAL, 0.02, l - 0.02, y + 0.1, y + 1.02, -0.02, 0.0, true); const n = Math.round(l / 1.9); for (let i = 0; i <= n; i++) q.box(STEEL18, (i * l) / n - 0.02, (i * l) / n + 0.02, y, y + 1.04, -0.05, 0.02); q.box('metal#8c9499', 0, l, y + 1.02, y + 1.06, -0.04, 0.02, true); };
  const storey = (y0: number, y1: number, out: number, a = 0.05, b = 0.05) => (q: Part, l: number) => {
    const n = Math.round(l / 1.75), w = l / n; for (let i = 0; i < n; i++) { q.flat(i % 5 === 3 ? TEAL : i % 3 ? '#b9bcbd' : 'glass#59646c', i * w, (i + 1) * w, y0, y1 - 0.45, 0.06); q.box(STEEL18, i * w - 0.04, i * w + 0.04, y0, y1 - 0.45, 0.05, 0.14); }
    q.box(STEEL18, -a, l + b, y1 - 0.45, y1 + 0.03, -0.1, out, true);
  };
  const W: Pt2[] = [[0.1, -1.7], [20.2, -1.0]], S: Pt2[] = [[20.2, -1.0], [24.4, -19.5]]; side(W[0], W[1], storey(27.84, 30.85, 0.95, 0.05, 0.95)); side(S[0], S[1], storey(27.84, 30.85, 0.95, 0.95));
  side([0.0, 0.42], [21.2, 0.42], rail(27.9)); side([21.75, -0.2], [26.5, -20.6], rail(27.9)); side([0.2, -0.85], [21.05, -0.15], rail(30.92)); side([21.05, -0.15], [25.2, -18.9], rail(30.92));
  const W2: Pt2[] = [[6.9, -4.6], [18.75, -4.2]], S2: Pt2[] = [[18.75, -4.2], [21.85, -17.8]]; side(W2[0], W2[1], storey(30.9, 33.75, 0.9, 0.05, 0.9)); side(S2[0], S2[1], storey(30.9, 33.75, 0.9, 0.9));
}

// ---- number 22, Hotel Ambassador: a storey of limestone before the old front, on it a terrace with a rail of white slats and a room of glass

export const X22N = [1.7, 4.75, 7.75, 12.2, 15.6, 20.0, 22.1, 26.3, 29.8], WING22 = 9.42;
const LIME: Mat = '#c9c3b5', STEEL22: Mat = 'metal#30363a', SLAB: Mat = '#d8d7d3';
/** courses of limestone, their joints not all in line */
function lime(p: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[], seed: number): void {
  p.wall(LIME, x0, x1, y0, y1, wins, 0, 0.2); const tone: Mat[] = ['#c5bfb0', '#cdc7b9', '#c8c1b3', '#cbc5b7'];
  p.detail(0.09, () => { for (let k = 0, y = y0; y < y1 - 0.05; k++, y += 0.46) {
    p.box('#a8a294', x0, x1, y - 0.008, y + 0.008, 0, 0.003); let x = x0 - ((k * 0.61 + seed) % 1.1); for (let i = 0; x < x1; i++) { const l = 0.8 + (((i * 7 + k * 3) % 5) * 0.14), a = Math.max(x0, x), b = Math.min(x1, x + l), t = Math.min(y1, y + 0.46); if (b - a > 0.1 && !wins.some((o) => b > o.x - o.w / 2 - 0.02 && a < o.x + o.w / 2 + 0.02 && t > o.lo && y < o.hi)) p.flat(tone[(i * 5 + k * 3) % 4], a + 0.006, b - 0.006, y + 0.01, t - 0.008, 0.004); x += l; }
  } });
}
const SLAB22: Pt2[] = [[0, 6.86], [0.05, 6.9], [0.05, 7.05], [0.16, 7.12], [0.34, 7.3], [0.62, 7.42], [0.62, 7.58], [0.74, 7.64], [0.74, 7.98], [-0.2, 8.02]];
/** white slats between grey posts */
function slats(p: Part, l: number): void {
  const n = Math.round(l / 1.06); p.box('metal#4c5256', 0, l, 9.06, 9.12, -0.03, 0.04, true); p.box('metal#4c5256', 0, l, 8.08, 8.12, -0.02, 0.02, true);
  for (let i = 0; i <= n; i++) p.box('metal#4c5256', (i * l) / n - 0.022, (i * l) / n + 0.022, 7.98, 9.1, -0.03, 0.03, true);
  p.detail(0.1, () => { for (let i = 0; i < n; i++) for (let k = 0; k < 7; k++) { const x = ((i + (k + 0.85) / 7.7) * l) / n; p.box('#e6e5e1', x - 0.05, x + 0.05, 8.14, 9.03, -0.012, 0.012, true); } });
}
/** pair of ionic capitals or one, its strip over two storeys, with a fluted block under the cornice */
const strip22 = (p: Part, m: Mat, x: number): void => { pilaster(p, m, x, 0.52, 11.2, 18.35, 0, 0.11, 'ionic'); p.box(m, x - 0.22, x + 0.22, 18.35, 19.05, 0, 0.09); p.detail(0.08, () => { for (const u of [-0.13, 0, 0.13]) p.box(m, x + u - 0.035, x + u + 0.035, 18.45, 19.0, 0.09, 0.12); }); };
/** shield with a scroll on one side, fringes under it */
const relief22 = (p: Part, m: Mat, x: number): void => stamp(p, `nm22relief${m}`, x, 0, 0, (q) => { q.box(m, -0.42, 0.42, 23.0, 23.14, 0, 0.12); shield(q, m, 0, 22.55, 0.02, 0.6, 0.72); garland(q, m, -0.42, 0.42, 22.95, 0.06, 0.26, 0.07); q.detail(0.08, () => { for (let k = 0; k < 6; k++) q.limb(m, [-0.25 + k * 0.1, 22.1, 0.05], [-0.23 + k * 0.09, 21.35 + (k % 2) * 0.14, 0.03], 0.04, 0.025, 4); }); });

export function market22(p: Part, { m }: { m: Mat }): void {
  const L = 31.9, X = X22N.slice(3), low: Win[] = [2.2, 7.6, 12.2, 15.6, 20.0, 22.1, 26.3, 29.8].map((x) => ({ x, w: 1.1, lo: 4.95, hi: 6.72 }));
  const f = new Part(); lime(f, 0, L, 3.45, 6.9, low, 0.3); glaze(f, 'sash#c8cac6', low, 2, 0, 0.14); for (const o of low) f.railing('metal#4c5256', o.x - 0.53, o.x + 0.53, o.lo + 0.04, 0.36, -0.04, 0.4, 0.02);
  // openings below: glass hall of the hotel, then the shop
  const gaps: Pt2[] = [[1.3, 9.2], [11.0, 13.6], [14.5, 17.1], [18.6, 21.2], [22.1, 24.7], [25.7, 28.3], [29.0, 31.2]]; let x = 0; const hall: Shop = { kind: 'hotel', from: 1, width: 8.5, seed: 0.21 }, mango: Shop = { kind: 'fashion', from: 11, width: 20.4, seed: 0.77 };
  for (const [a, b] of [...gaps, [L, L]] as Pt2[]) { if (a - x > 0.05) lime(f, x, a, -0.5, 3.45, [], x); if (b > a) { const h = a < 2; f.box(h ? STEEL22 : LIME, a, b, h ? 3.05 : 3.1, 3.45, -0.35, 0.0); glazed(f, h ? hall : mango, a, b, 0.05, h ? 3.05 : 3.1, h ? -0.05 : -0.3, h ? STEEL22 : 'metal#232323', h ? 6 : 2, h ? [2, 3] : a === 11 ? [0, 1] : [], 0.05); if (!h) for (const [u, s] of [[a, 1], [b, -1]]) f.quad(LIME, ...((s > 0 ? [[u, -0.5, 0], [u, -0.5, -0.3], [u, 3.1, -0.3], [u, 3.1, 0]] : [[u, -0.5, -0.3], [u, -0.5, 0], [u, 3.1, 0], [u, 3.1, -0.3]]) as [V3, V3, V3, V3]), 0.8); } x = b; }
  f.box('#1d1d1e', 13.75, 15.3, 3.62, 4.42, 0.02, 0.12); f.text('#efeeea', 'MANGO', 14.52, 3.9, 0.24, 0.125, 0, 6.6); p.add(f, 0, 0, 0.36);
  p.run([[-0.12, -5.0], [-0.12, 0.36], [L, 0.36]], SLAB22, SLAB); p.quad(SLAB, [-0.1, 8.02, 0.5], [L, 8.02, 0.5], [L, 8.02, -0.2], [-0.1, 8.02, -0.2]); p.quad(SLAB, [-0.1, 8.02, -0.2], [WING22, 8.02, -0.2], [WING22, 8.02, -1.15], [-0.1, 8.02, -1.15]);
  p.on([-0.82, 1.0], [L, 1.0], slats); p.on([-0.82, -5.0], [-0.82, 1.0], slats);
  // north side of that storey
  p.on([-0.12, -5.05], [-0.12, 0.36], (q, l) => { lime(q, 0, l, -0.5, 6.9, [], 0.7); q.box('metal#8d8d86', 0.55, 1.5, 4.9, 6.6, 0, 0.04); q.detail(0.1, () => { for (let k = 0; k < 17; k++) q.box('#5f605c', 0.6, 1.45, 4.96 + k * 0.095, 4.99 + k * 0.095, 0.04, 0.045); }); });
  room22(p); canopy22(p);
  // the wing beside the terrace
  p.on([WING22, -5.02], [WING22, 0.02], (q, l) => wing22(q, m, l));
  for (const u of [9.98, 13.5, 16.75, 18.05, 23.05, 24.3, 27.8, 31.3]) strip22(p, m, u);
  // both windows in the middle under one round gable
  stamp(p, `nm22hood${m}`, (X[2] + X[3]) / 2, 14.55, 0, (q) => { for (const s of [-1, 1]) { bracket(q, m, s * 1.72, 0.0, 0.5, 0, 0.3, 0.2); bracket(q, m, s * 0.32, 0.0, 0.5, 0, 0.3, 0.2); } q.box(m, -1.8, 1.8, 0.06, 0.46, 0, 0.1); q.hood(m, 0, 1.86, 0.48, 0, 2, 0.44, 0.72); shield(q, m, 0, 1.08, 0.2, 0.62, 0.78); garland(q, m, -1.2, -0.35, 0.95, 0.2, 0.16, 0.07); garland(q, m, 0.35, 1.2, 0.95, 0.2, 0.16, 0.07); });
  for (const u of [9.95, 13.85, 27.95, 31.2]) relief22(p, m, u); for (const u of [17.7, 24.3]) { relief22(p, m, u); garland(p, m, u - 0.95, u + 0.95, 23.05, 0.1, 0.35, 0.09); }
  // consoles under the first floor cornice, a garland between them in the middle
  for (const u of [9.98, 13.5, 16.75, 18.05, 23.05, 24.3, 27.8, 31.3]) for (const s of [-0.2, 0.2]) bracket(p, m, u + s, 10.05, 10.75, 0, 0.36, 0.22); for (let k = 0; k < 4; k++) garland(p, m, 18.6 + k * 1.02, 19.55 + k * 1.02, 10.62, 0.05, 0.16, 0.06);
  // slate over it, in the wing further back
  const slate: Mat = '#666d75'; slope(p, WING22, L, 26.35, 0.32, 31.15, 0.05, slate); slope(p, -0.56, WING22, 26.35, -4.7, 31.15, -4.97, slate); p.on([WING22, -5.02], [WING22, 0.32], (q, l) => slope(q, 0, l, 26.35, 0.25, 31.15, 0.0, slate));
  p.run([[-0.56, -5.02], [WING22 - 0.05, -5.02], [WING22 - 0.05, 0], [L, 0]], [[0.04, 30.85], [0.22, 30.9], [0.32, 31.05], [0.32, 31.2], [-0.4, 31.28]], 'metal#5d666d');
  for (const u of X) dormer22(p, u, 26.9, 0); for (const u of [2.6, 6.6]) dormer22(p, u, 26.9, -5.02);
  p.curve(() => { const c = (X[2] + X[3]) / 2, wave = (t: number): number => 29.35 + 0.42 * Math.sin((t + 0.5) * Math.PI) + 0.18 * Math.cos(t * Math.PI * 3); for (let k = 0; k < 12; k++) { const [s, t] = [k / 12 - 0.5, (k + 1) / 12 - 0.5], [a, b] = [c + s * 4.3, c + t * 4.3]; p.quad('metal#5d666d', [a, wave(s), 0.72], [b, wave(t), 0.72], [b, wave(t) + 0.13, 0.72], [a, wave(s) + 0.13, 0.72]); p.quad('metal#5d666d', [a, wave(s) + 0.13, 0.72], [b, wave(t) + 0.13, 0.72], [b, wave(t) + 0.2, 0.0], [a, wave(s) + 0.2, 0.0]); } });
}
/** the wall that looks north over the terrace: one axis between two flat pillars */
function wing22(p: Part, m: Mat, l: number): void {
  const g = new Part(), c = l / 2 + 0.05, wall: Mat = '#cbc6bb', wins: Win[] = [{ x: c, w: 1.2, lo: 12, hi: 14.35 }, { x: c, w: 1.15, lo: 16.45, hi: 18.6 }, { x: c, w: 1.15, lo: 21, hi: 23.3 }];
  high(g, wall, 0, l, 11.0, 24.65, wins, 0.18); glaze(g, 'sash#dcdad5', wins, 2, 1, 0.14); g.quad(wall, [0, 11, 0], [0, 11, -0.3], [0, 24.65, -0.3], [0, 24.65, 0]);
  for (const o of wins) { frame(g, m, o.x - o.w / 2 - 0.15, o.x + o.w / 2 + 0.15, o.lo - 0.02, o.hi + 0.15, 0, 0.14, 0.05); g.box(m, o.x - 0.85, o.x + 0.85, o.lo - 0.14, o.lo, 0, 0.2, true); }
  g.box(m, c - 0.75, c + 0.75, 14.55, 14.9, 0, 0.08); g.hood(m, c, 0.95, 14.9, 0, 1, 0.4, 0.55); rails(g, m, c - 0.7, c + 0.7, 11.15, 0.7, 0.06, 0.24, 0.16);
  strip22(g, m, 0.62); strip22(g, m, l - 0.5); for (const u of [0.75, l - 0.6]) relief22(g, m, u); g.courses(wall, 1.0, c - 0.85, 11.3, 19, 0, 0.02, 0.5); g.courses(wall, c + 0.85, l - 0.85, 11.3, 19, 0, 0.02, 0.5);
  p.add(g, 0, 0, 0.12);
}
/** room of steel and glass on the terrace */
function room22(p: Part): void {
  const [x0, x1, z0, z1, y0, y1] = [0.02, WING22 - 0.02, -5.0, -1.1, 8.02, 13.12], glass: Mat = 'glass#46545a';
  const face = (q: Part, l: number, n: number) => { q.flat(glass, 0, l, y0, y1, 0); for (let i = 0; i <= n; i++) q.box(STEEL22, Math.max(0, (i * l) / n - 0.035), Math.min(l, (i * l) / n + 0.035), y0, y1, 0, 0.07); for (const y of [y0 + 0.06, y1 - 1.35, y1 - 0.04]) q.box(STEEL22, 0, l, y - 0.045, y + 0.045, 0, 0.06); q.detail(0.1, () => { for (let i = 0; i < n * 2; i++) q.box('#8b8f8c', ((i + 0.3) * l) / n / 2, ((i + 0.62) * l) / n / 2, y0 + 0.1, y0 + 0.75 + (i % 3) * 0.16, 0.002, 0.006); }); };
  p.on([x0, z1], [x1, z1], (q, l) => face(q, l, 9)); p.on([x0, z0], [x0, z1], (q, l) => face(q, l, 5));
  p.quad('glass#6d7b80', [x0, y1, z1], [x1, y1, z1], [x1, y1 + 0.12, z0], [x0, y1 + 0.12, z0]); for (let i = 0; i <= 9; i++) { const x = x0 + ((x1 - x0) * i) / 9; p.box(STEEL22, x - 0.03, x + 0.03, y1, y1 + 0.13, z0, z1, true); }
}
/** roof of steel and glass over the entrance, long and pointed like a boat, the name in tall letters on its edge */
function canopy22(p: Part): void {
  const c = 5.3, half = 5.6, y = 3.62, z0 = 0.4, d = 3.0, n = 20, edge = (t: number): number => z0 + d * Math.pow(Math.max(0, 1 - t * t), 0.55), steel: Mat = 'metal#8d9290';
  for (let i = 0; i < n; i++) {
    const [s, t] = [(2 * i) / n - 1, (2 * (i + 1)) / n - 1], [a, b] = [c + s * half, c + t * half], [u, v] = [edge(s), edge(t)];
    p.quad(steel, [a, y, u], [b, y, v], [b, y + 0.2, v], [a, y + 0.2, u]); p.quad(steel, [a, y + 0.2, u], [b, y + 0.2, v], [b, y + 0.2, z0], [a, y + 0.2, z0]);
    const k = 0.62, q = (e: number) => z0 + (e - z0) * k; p.quad(steel, [a, y, q(u)], [b, y, q(v)], [b, y, v], [a, y, u]); p.quad('glass#7e8c8a', [a, y, z0], [b, y, z0], [b, y, q(v)], [a, y, q(u)]); if (i) p.box(steel, a - 0.025, a + 0.025, y - 0.05, y, z0, q(u));
  }
  [...'AMBASSADOR'].forEach((s, i) => { const x = 1.7 + i * 0.66; const e = edge((x - c) / half) - 0.3; p.text('metal#b4b8b7', s, x, y + 0.27, 0.72, e, 0.12, 6.4); p.box(steel, x - 0.02, x + 0.02, y + 0.18, y + 0.3, e + 0.02, e + 0.06); });
  for (const x of [1.6, 3.7, 6.9, 9.0]) { p.limb('metal#b4b8b7', [x, 6.2, 0.4], [x, y + 0.2, edge((x - c) / half) * 0.72], 0.022, 0.022, 5); p.box('metal#5a5f60', x - 0.09, x + 0.09, 6.08, 6.32, 0.36, 0.44); }
}
