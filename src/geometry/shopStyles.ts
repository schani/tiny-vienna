import * as THREE from 'three';
import type { DisplayTile } from './shopRooms';
import type { Face, Setting } from './shopLetters';
import type { Icon } from './shopTextures';
import type { ShopPoi } from './shopfronts';

export interface ShopStyle {
  label: string;
  setting: Setting;
  frame: 'wood' | 'stone' | 'modern';
  frameCol: THREE.Color;
  fasciaCol?: THREE.Color;
  letterCol: THREE.Color;
  /** 'sill': on the panel under each window */
  letters: 'fascia' | 'wall' | 'sill' | 'none';
  sillCol?: THREE.Color;
  noDoor?: boolean;
  litSign?: boolean;
  display: DisplayTile;
  door?: 'shopdoor' | 'hoteldoor';
  maxSpan: number;
  lit: boolean;
  awning?: { col: THREE.Color; stripes?: boolean; text?: boolean; textCol?: THREE.Color; depth?: number };
  icon?: Icon;
  iconAtStart?: boolean;
  iconSize?: number;
  flags?: string[];
  blade?: { bg: THREE.Color; fg: THREE.Color; lit?: boolean; width?: number; height?: number; text?: string; y?: number };
  canopy?: { col: THREE.Color; textCol: THREE.Color; depth: number };
  arched?: boolean;
  crest?: 'ends' | 'arms' | 'center' | 'fissure';
  /** windows and doors of a stone front: bronze or wood; dark stone gets bronze by itself */
  sash?: THREE.Color;
  /** small showcases on the stone at both sides */
  cases?: boolean;
  /** a second front of the same shop at the left, in this stone, with its own second line */
  annex?: { col: THREE.Color; share: number; sub?: string };
  /** small second line under the name */
  sub?: string;
  banner?: THREE.Color;
}

const C = (hex: string) => new THREE.Color(hex);
const HAMTIL: Partial2 = { frame: 'wood', frameCol: '#6b4426', letters: 'sill', sillCol: '#1f6e5c', letterCol: '#f2f2ec', display: 'gift', noBlade: true, awningCol: undefined, icon: undefined };

const GOLD = '#d9b45a';
export const LUXURY_STREETS = new Set(['Kohlmarkt', 'Graben', 'Tuchlauben', 'Bognergasse', 'Am Hof', 'Neuer Markt', 'Kärntner Straße', 'Stephansplatz', 'Michaelerplatz', 'Seilergasse', 'Spiegelgasse']);
const WOOD = ['#2b1d15', '#1c1a19', '#1f3328', '#3b2618', '#4a1c1c', '#22262c'];
const AWNINGS = ['#7a1f24', '#1f4a32', '#2a2a2a', '#d8cbb0', '#5a3a24', '#8a2a2a', '#264a3a', '#efe8d8'];

export type Partial2 = Partial<Omit<ShopStyle, 'sash' | 'annex' | 'frameCol' | 'fasciaCol' | 'letterCol' | 'sillCol'>> & {
  frameCol?: string;
  sashCol?: string;
  annexCol?: string;
  annexSub?: string;
  sillCol?: string;
  fasciaCol?: string;
  letterCol?: string;
  awningCol?: string;
  awningText?: boolean;
  awningTextCol?: string;
  awningStripes?: boolean;
  bladeBg?: string;
  bladeFg?: string;
  bladeLit?: boolean;
  bladeText?: string;
  bladeW?: number;
  bladeH?: number;
  bladeY?: number;
  canopyCol?: string;
  canopyTextCol?: string;
  canopyDepth?: number;
  noBlade?: boolean;
  bannerCol?: string;
};

/**
 * Per-business overrides, keyed by OSM name. Only facts seen in the reference photographs
 * (reference/streets/meta-shops.json) belong here.
 */
export const SHOP_OVERRIDES: Record<string, Partial2> = {
  // reference/streets/shops/shop-3.jpg, commons: Knize2.JPG, Knize - Graben, Vienna (5373866890).jpg — black granite portal of Adolf Loos with rounded flanks, cherry-wood windows, two showcases; the younger front beside it in pale stone
  Knize: { frame: 'stone', frameCol: '#1d1c1f', fasciaCol: '#1d1c1f', letterCol: '#dcb983', display: 'men', noBlade: true, crest: 'arms', sub: 'New York\u2003Paris\u2003Bad Gastein', maxSpan: 3, sashCol: '#7a4c26', cases: true, annexCol: '#d9d4c8', annexSub: 'Prêt-à-porter', awningCol: undefined, bannerCol: undefined, arched: false },
  // shops/shop-2.jpg — Kohlmarkt 16, preserved Manz portal: black veined marble, gilt MANZ between double eagles
  n2699681946: { label: 'Manz', frame: 'stone', frameCol: '#1f1e22', fasciaCol: '#1f1e22', letterCol: '#d6b45c', display: 'books', noBlade: true, crest: 'ends', maxSpan: 2 },
  // shops/shop-5.jpg — long terracotta-red awning lettered in white, gilt camel sign on a bracket
  'Zum Schwarzen Kameel': { frame: 'wood', frameCol: '#2b1d15', awningCol: '#b4432f', awningText: true, awningTextCol: '#f4efe6', icon: 'kameel', iconSize: 0.8, display: 'restaurant', maxSpan: 5, noBlade: true },
  // shops/shop-6.jpg — carved red-and-gold portal, gilt letters on black fascia, crowned crest, chandelier in the window
  'J. & L. Lobmeyr': { frame: 'wood', frameCol: '#b0352b', fasciaCol: '#1c1a18', letterCol: '#d9b45a', display: 'antiques', crest: 'center', noBlade: true, maxSpan: 2 },
  // shops/shop-4.jpg — cream pilaster front, cream CAFÉ board with dark letters, dark wood door, no awning
  'Café Hawelka': { label: 'Café', frame: 'modern', frameCol: '#3a2a1e', fasciaCol: '#ece6d6', letterCol: '#2a2420', display: 'cafe', noBlade: true, maxSpan: 2 },
  // shops/shop-11.jpg — cream metal portal, gold relief letters, cream scalloped awning lettered in brown
  'Altmann & Kühne': { frame: 'modern', frameCol: '#e2d8bc', fasciaCol: '#f1ede2', letterCol: '#43372a', awningCol: '#ece3cc', awningText: true, awningTextCol: '#5a3a24', display: 'sweets', noBlade: true, maxSpan: 1 },
  // shops/shop-12.jpg — Hollein's brown granite slab front with a bronze fissure, no lettering
  'Schullin I': { frame: 'stone', frameCol: '#5f4a2b', fasciaCol: '#a39d98', letters: 'none', display: 'jewelry', noBlade: true, crest: 'fissure', maxSpan: 2 },
  // heroes/sacher/shop-1…4, 7, 10, 12 (2026): wine-red awnings with gold lettering, black entrance canopy, five flags
  'Hotel Sacher': {
    label: 'Hotel Sacher', frame: 'wood', frameCol: '#2a1c14', letters: 'none', display: 'hotel', door: 'hoteldoor', noBlade: true, maxSpan: 3,
    canopyCol: '#141414', canopyTextCol: '#d9b45a', canopyDepth: 2.4, flags: ['flagUS', 'flagDE', 'flagAT', 'flagUK', 'flagEU'],
  },
  'Café Sacher Wien': { label: 'Café Sacher', awningCol: '#a3182a', awningText: true, awningTextCol: '#f0e0c8', icon: 'sacher', iconSize: 0.95, display: 'cafe', maxSpan: 3 },
  'Sacher Eck': { label: 'Sacher', awningCol: '#8a1a28', awningText: true, awningTextCol: '#d9b45a', display: 'cafe', maxSpan: 2 },
  'Sacher Confiserie': { label: 'Sacher', awningCol: '#8a1a28', awningText: true, awningTextCol: '#d9b45a', display: 'sweets', maxSpan: 2 },
  'Sacher Salon': { label: 'Sacher', awningCol: '#8a1a28', awningText: true, awningTextCol: '#d9b45a', display: 'cafe', maxSpan: 2 },
  // heroes/sacher/shop-1: the hotel restaurants' windows under wine-red awnings with the gold S
  ...Object.fromEntries(
    ['Rote Bar', 'Blaue Bar', 'hero:Sacher'].map((n) => [
      n,
      { label: 'S', letters: 'none', icon: undefined, litSign: false, awningCol: '#8a1a28', awningText: true, awningTextCol: '#d9b45a', display: 'restaurant', maxSpan: 2 } as Partial2,
    ])
  ),
  // heroes/sacher/shop-8, 11 (2022): awnings gone, dark frames with small gold signs
  'Wilhelm Jungmann & Neffe': { label: 'Jungmann & Neffe', frame: 'wood', frameCol: '#1c1a18', letterCol: '#d9b45a', display: 'fashion', noBlade: true, maxSpan: 2 },
  // shops/shop-9.jpg — white awning lettered MOZART CAFE MOZART, gilt CAFE letters on the facade
  'Cafe Mozart': { label: 'Café Mozart', frame: 'wood', frameCol: '#2b1d15', letterCol: '#d9b45a', letters: 'wall', awningCol: '#f2efe8', awningText: true, awningTextCol: '#3a3a3a', display: 'cafe', noBlade: true, maxSpan: 4 },
  // shops/shop-14.jpg — gilt script on the ochre facade, cream awnings lettered "Café Tirolerhof"
  'Cafe Tirolerhof': { label: 'Tirolerhof', frame: 'wood', frameCol: '#3a2618', letterCol: '#c9a24a', letters: 'wall', awningCol: '#ece6d4', awningText: true, awningTextCol: '#6a5a40', display: 'cafe', noBlade: true, maxSpan: 4 },
  // shops/shop-15.jpg — burgundy fascia with gilt CAFE FRAUENHUBER over arched dark-wood windows, no awning
  Frauenhuber: { label: 'Cafe Frauenhuber', frame: 'wood', frameCol: '#3a2618', fasciaCol: '#6a1f28', letterCol: '#d9b45a', display: 'cafe', noBlade: true, maxSpan: 4 },
  // shops/shop-28.jpg, shop-29.jpg — gilt letters over brown-framed windows, black oval sign with gilt double eagle on a scroll bracket
  Demel: { label: 'Demel', frame: 'wood', frameCol: '#4a2e1c', fasciaCol: '#2a1a12', letterCol: '#d9b45a', icon: 'demel', iconSize: 0.85, display: 'sweets', noBlade: true, maxSpan: 3 },
  // shops/shop-27.jpg — Graben 19: dark teal fascia, gilt letters, frameless glass
  'Julius Meinl': { frame: 'modern', frameCol: '#1c2a2a', fasciaCol: '#0f5a5e', letterCol: '#d9b45a', awningCol: undefined, display: 'food', noBlade: true, maxSpan: 4 },
  // shops/shop-32.jpg — honey wood front, round navy medallion with gilt rim, navy flag
  'A. E. Köchert': { label: 'A.E.Köchert', setting: { face: 'classic', caps: true, track: 0.025 }, frame: 'wood', frameCol: '#a8723a', letterCol: '#d9b45a', icon: 'medallionNavy', iconSize: 0.7, flags: ['flagNavy'], display: 'jewelry', noBlade: true, maxSpan: 3 },
  // neuer-markt photos — charcoal fascia, gilt "Konditorei OBERLAA", glazed corner
  'Kurkonditorei Oberlaa': { label: 'Konditorei Oberlaa', frame: 'modern', frameCol: '#3c4045', fasciaCol: '#3c4045', letterCol: '#d9b45a', display: 'sweets', noBlade: true, maxSpan: 3 },
  // shops/shop-20.jpg — grey marble, two large round arches with cream surrounds, dark wood
  'Rozet & Fischmeister': { frame: 'stone', frameCol: '#8a8d8e', letterCol: '#d9b45a', arched: true, display: 'jewelry', noBlade: true, maxSpan: 2 },
  // shops/shop-18.jpg — yellow mosaic piers, dark-brown frames, lace curtains
  'Café Bräunerhof': { label: 'Café Bräunerhof', frame: 'wood', frameCol: '#e0c040', fasciaCol: '#3a2618', letterCol: '#e8d8a8', display: 'lace', noBlade: true, maxSpan: 3 },
  // shops/shop-17.jpg — Loos' American Bar: red-brown marble, four bays, slanted US-flag glass sign
  Loosbar: { label: 'American Bar', frame: 'stone', frameCol: '#7a3a2e', fasciaCol: '#2a1a14', letterCol: '#f0e0b0', icon: 'flagUS', iconSize: 0.8, display: 'bar', noBlade: true, maxSpan: 4 },
  'Chez Nous': { label: 'American Bar', frame: 'stone', frameCol: '#7a3a2e', fasciaCol: '#2a1a14', letterCol: '#f0e0b0', display: 'bar', noBlade: true, maxSpan: 1 },
  // shops/shop-33.jpg — red individual letters on beige stone
  'Alte Feldapotheke': { frame: 'stone', frameCol: '#d8ccb0', letterCol: '#b02a2a', letters: 'wall', display: 'pharmacy', icon: 'apotheke', iconSize: 0.72, maxSpan: 2 },
  // singerstrasse/shop-1.jpg — brown-red fascia letters, brown APOTHEKE box with green cross
  'Apotheke "Zum goldenen Reichsapfel"': { label: 'Zum goldenen Reichsapfel', frame: 'wood', frameCol: '#3a2418', fasciaCol: '#e6dcc8', letterCol: '#8a2a1e', display: 'pharmacy', icon: 'apotheke', iconSize: 0.72, bladeBg: '#4a2e1e', bladeFg: '#f4f1ea', bladeText: 'Apotheke', maxSpan: 2 },
  // singerstrasse photo — dark-red wood front, black fascia, gilt letters
  'Cantinetta La Norma': { label: 'La Norma', frame: 'wood', frameCol: '#6b1e1e', fasciaCol: '#141210', letterCol: '#d9b45a', display: 'restaurant', noBlade: true, maxSpan: 3 },
  // kohlmarkt/shop-*.jpg — black dome awnings lettered GUCCI over the arched mezzanine windows
  Gucci: { frame: 'stone', frameCol: '#1d1c1f', fasciaCol: '#1d1c1f', letterCol: '#f4f1ea', litSign: true, awningCol: '#161616', awningText: true, awningTextCol: '#f4f1ea', noBlade: true, maxSpan: 3 },
  // graben/shop-4.jpg — round black sign with white letters
  'Trześniewski': { frame: 'modern', frameCol: '#1d1c1f', fasciaCol: '#1d1c1f', letterCol: '#f4f1ea', icon: 'roundBlack', iconSize: 0.8, display: 'restaurant', noBlade: true, maxSpan: 2 },
  // neuer-markt photos — vertical red sign
  'Hotel Europa Wien': { label: 'Hotel Europa', frame: 'stone', frameCol: '#ddd3c0', letterCol: '#d9b45a', display: 'hotel', door: 'hoteldoor', bladeBg: '#b0262a', bladeFg: '#ffffff', bladeLit: true, bladeText: 'EUROPA', bladeW: 0.62, bladeH: 2.6, maxSpan: 3 },
  // heroes/kohlmarkt-11/shop-1…4: burgundy wooden front wrapping the corner, gold script, burgundy awnings
  'House of Gentlemen': { frame: 'wood', frameCol: '#6e1a22', fasciaCol: '#6e1a22', letterCol: '#d9b45a', awningCol: '#6e1a22', awningText: false, noBlade: true, maxSpan: 3 },
  // heroes/kohlmarkt-11 (2009): dark fascia, white serif APOTHEKE
  n333302666: { label: 'Apotheke', frame: 'wood', frameCol: '#1c1a18', fasciaCol: '#1a1a1a', letterCol: '#f4f4f4' },
  // heroes/heiner/shop-1: Kärntner Straße 21, red granite arch, gold lettering
  n948605606: { label: 'L. Heiner', frame: 'stone', frameCol: '#8a3a32', letterCol: '#d9b45a', arched: true, display: 'sweets', noBlade: true, maxSpan: 2 },
  // heroes/ambassador/shop-1 (2020, mostly hoarded): AMBASSADOR letters over a glass canopy
  'Hotel Ambassador': { label: 'Ambassador', letters: 'wall', letterCol: '#5a5d60', noBlade: true, canopyCol: '#aebcc2', canopyTextCol: '#2a2a2a', canopyDepth: 1.8 },
  // heroes/bristol/shop-4: cream awning; shop-2: green fascia and white awnings at the Ring corner
  'Opern Apotheke': { awningCol: '#ece6d4', awningText: true, awningTextCol: '#2a2a2a', noBlade: true },
  'Tuchlauben Eis': { fasciaCol: '#1f5a3a', letterCol: '#f4f4f4', awningCol: '#f4f2ec', awningText: false },
  // heroes/todesco/shop-4, 5: mint-green arched frames, gilt wall lettering, pale mint awnings with gold script
  'K. u. K. Hoflieferanten - Gerstner & Schlumberger': {
    label: 'Gerstner K.u.K. Hofzuckerbäcker', frame: 'wood', frameCol: '#9ccaa4', letterCol: '#d9b45a', letters: 'wall', arched: true,
    awningCol: '#d6e6c6', awningText: true, awningTextCol: '#a8843a', display: 'sweets', noBlade: true, maxSpan: 3,
  },
  // heroes/todesco/shop-2: two small light-blue awnings
  Humanic: { awningCol: '#9cc4e4', awningText: false },
  // heroes/todesco/shop-1, 3: gold lettering on the corner
  'Popp & Kretschmer': { letters: 'wall', letterCol: '#d9b45a' },
  // heroes/albertina/shop-6: black box portal, white "film museum"
  'Österreichisches Filmmuseum': { label: 'filmmuseum', frame: 'modern', frameCol: '#2a2c30', fasciaCol: '#2a2c30', letterCol: '#f4f4f4', door: 'shopdoor', noBlade: true, maxSpan: 1 },
  // heroes/albertina/shop-8: rust-brown plate, cream serif letters
  'Bitzinger Augustinerkeller': { label: 'Augustiner Keller', fasciaCol: '#8a4a2a', letterCol: '#f0e4c8', awningCol: undefined, noBlade: true },
  // heroes/haas-haus/shop-3, 4: stainless "DO&CO HOTEL" canopy at the turret
  'DO&CO Hotel': { label: 'DO&CO Hotel', letters: 'none', canopyCol: '#b8bcc0', canopyTextCol: '#222222', canopyDepth: 1.4, noBlade: true },
  'Schullin Uhren "Im Looshaus"': { label: 'Schullin', maxSpan: 3 },
  // heroes/hochhaus-herrengasse/shop-1…3
  Vapiano: { letterCol: '#d9262a' },
  'Post 1014 Wien': { display: 'bank' },
  'Unger und Klein': { letterCol: '#d8d8d8' },
  // heroes/kaerntnerhof/shop-3, 6: cream canopy lettered HOTEL ASTORIA, four flags
  'Hotel Astoria Vienna, Curio Collection by Hilton': {
    label: 'Hotel Astoria', letters: 'none', canopyCol: '#ece6d2', canopyTextCol: '#2a2a2a', canopyDepth: 2.2,
    flags: ['flagAT', 'flagEU', 'flagUS', 'flagDE'], noBlade: true, maxSpan: 3,
  },
  // heroes/kaerntnerhof/shop-1: black fascia, green fluted canopy
  'Oakberry Açai': { label: 'OAKBERRY AÇAI', setting: { face: 'italic', caps: true, track: 0.035 }, fasciaCol: '#3f312c', letterCol: '#f4f4f4', awningCol: undefined, awningText: false, noBlade: true },
  // heroes/kaerntnerhof/shop-4, 5: beige stone fascia, black WAGNER, white awning
  'Juwelier Wagner': { label: 'Wagner', fasciaCol: '#d8ccb4', letterCol: '#111111', awningCol: '#f4f2ec', awningText: true, awningTextCol: '#1c2a4a', noBlade: true },
  // heroes/grabenhof/shop-1…3: bay counts per business, red Rauch blade
  'Mont Blanc': { label: 'Montblanc', maxSpan: 2 },
  'Max Mara': { label: 'MaxMara', maxSpan: 2 },
  Longchamp: { maxSpan: 3 },
  'Bijou Brigitte': { maxSpan: 2 },
  Rauch: { bladeBg: '#c8202a', bladeFg: '#ffffff' },
  // hamtil.at (opera arcade): brown wood frames, teal panels lettered in white under the windows
  'hero:Hamtil & Söhne': HAMTIL,
  // hamtil.at, Wollzeile: black band and blade, white letters, yellow window backs
  n10674921498: { frame: 'modern', frameCol: '#1c1c1c', fasciaCol: '#141414', letterCol: '#f4f4f4', litSign: false, bladeBg: '#141414', bladeFg: '#f4f4f4', display: 'gift', maxSpan: 3 },
  // ankerbrot.at, branch "bei der Oper": red wall letters over the arches, red box sign
  'hero:Anker': { label: 'Anker bei der Oper', awningCol: undefined, icon: undefined, letters: 'wall', letterCol: '#a3242f', litSign: true, display: 'cafe', noBlade: false, bladeBg: '#b5232e', bladeFg: '#ffffff', bladeText: 'Anker', bladeLit: true, bladeY: 4.6, maxSpan: 7 },
  // manner.com, Stephansplatz: arched door in a pale stone surround, pink light box with blue script
  'Manner Shop Wien 1': { label: 'Manner', frame: 'stone', frameCol: '#d9dcd8', letters: 'none', arched: true, display: 'sweets', bladeBg: '#f2a596', bladeFg: '#1d3f9a', bladeLit: true, bladeW: 1.2, bladeH: 1.0, bladeY: 4.3, maxSpan: 1 },
  // castelletto.at, Graben 31: white cassette with black script, white awning
  "Café de l'Europe": { frame: 'modern', frameCol: '#26241f', fasciaCol: '#f2eee4', letterCol: '#2a2420', awningCol: '#f4f1e8', awningText: false, icon: undefined, display: 'restaurant', noBlade: true, maxSpan: 3 },
  // Commons "Singerstraße 16 Portal" (2015): one window right of the portal
  'WOKA LAMPS VIENNA': { label: 'WOKA', maxSpan: 1 },
  // wienerseife.at, Herrengasse: grey lettering, no projecting sign
  'Wiener Seife': { letterCol: '#c4c6c6', noBlade: true },
  // shops/shop-46: pale stone, black frames, black letters
  Chanel: { frame: 'modern', frameCol: '#161616', fasciaCol: '#ece8e0', letterCol: '#111111', litSign: false, awningCol: undefined, noBlade: true },
  // shops/shop-47: white board, blue letters
  Birkenstock: { fasciaCol: '#f4f2ec', letterCol: '#1f4a94', litSign: false, awningCol: undefined, display: 'shoes' },
  // heroes/kaerntnerhof/shop-2: white oval sign with red letters
  Lubella: { fasciaCol: '#f4f1ea', letterCol: '#b02a2a', awningCol: undefined, noBlade: true },
  // shops/shop-48 (2026): cream board, red-pink band; grey-green metal front; orange fascia, blade and awning
  n4239870391: { frame: 'modern', frameCol: '#e6d3a8', fasciaCol: '#c23a50', letterCol: '#ffffff', litSign: false, bladeBg: '#b0202c', bladeFg: '#ffffff', awningCol: undefined, icon: undefined, display: 'chocolate', maxSpan: 3 },
  Vitavien: { frame: 'modern', frameCol: '#34382f', fasciaCol: '#4a4f46', letterCol: '#f0ece0', awningCol: undefined, icon: undefined, display: 'sweets', noBlade: true },
  'Mayr & Fessler': { frame: 'modern', frameCol: '#5a3a24', fasciaCol: '#d9582a', letterCol: '#ffffff', awningCol: '#d9582a', awningText: false, icon: undefined, bladeBg: '#d9582a', bladeFg: '#ffffff', bladeText: 'Mayr &\nFessler', display: 'gift', maxSpan: 3 },
  // kaerntner-strasse/shop-1 (2024): white script on the rusticated arches; tall black blade
  '& Other Stories': { label: '& Other Stories', frame: 'stone', frameCol: '#b0a694', fasciaCol: '#9c9282', letterCol: '#f4f1ea', arched: true, awningCol: undefined, bannerCol: undefined, noBlade: true, maxSpan: 5 },
  "Marc O'Polo": { frame: 'modern', frameCol: '#1a1a1a', letterCol: '#f4f4f4', awningCol: undefined, bladeBg: '#141414', bladeFg: '#f4f4f4', bladeText: "Marc\nO'Polo", bladeW: 0.95, bladeH: 1.5, bladeY: 4.8 },
  // kaerntner-strasse/shop-4 (2019): black and taupe fascias and blades, white letters; pale Palmers blade
  Calzedonia: { frame: 'modern', frameCol: '#d8d4cc', fasciaCol: '#141414', letterCol: '#ffffff', litSign: true, awningCol: undefined, bladeBg: '#141414', bladeFg: '#ffffff', maxSpan: 3 },
  Falconeri: { frame: 'modern', frameCol: '#d8d4cc', fasciaCol: '#8a8078', letterCol: '#ffffff', litSign: true, awningCol: undefined, bladeBg: '#8a8078', bladeFg: '#ffffff', maxSpan: 3 },
  Palmers: { frame: 'modern', bladeBg: '#d6d6da', bladeFg: '#4a4a52', awningCol: undefined },
  // shops/shop-57 (2023): white blade, dark letters; two-storey teal glass front
  Swarovski: { frame: 'modern', frameCol: '#d8d2c6', bladeBg: '#f2f1ec', bladeFg: '#34363a', awningCol: undefined, maxSpan: 3 },
  Mango: { frame: 'modern', frameCol: '#3f5a58', fasciaCol: '#4a6a68', letterCol: '#ffffff', awningCol: undefined, noBlade: true, maxSpan: 4 },
  // shops/shop-58 (2022): dark arch, large cream letters; black dome awning with white letters
  'Casino Wien': { frame: 'stone', frameCol: '#1a1714', fasciaCol: '#1a1714', letterCol: '#f4ead0', litSign: true, arched: true, icon: undefined, bladeBg: '#141414', bladeFg: '#f4f1ea', bladeText: 'Casino\nWien', bladeLit: true, bladeY: 4.6, maxSpan: 4 },
  'Gerhard D. Wempe GmbH': { label: 'Wempe', frame: 'stone', frameCol: '#e2d8c0', arched: true, icon: undefined, letterCol: '#2a2622', awningCol: '#161616', awningText: true, awningTextCol: '#ffffff', noBlade: true, maxSpan: 2 },
  // shops/shop-59 (2022): white front with green letters; blue blades; red blade
  'United Colors of Benetton': { label: 'Benetton', frame: 'modern', frameCol: '#ecebe6', fasciaCol: '#f4f4f0', letterCol: '#1f8a4a', awningCol: undefined, bladeBg: '#f4f4f0', bladeFg: '#1f8a4a', maxSpan: 3 },
  'Erste Bank': { frame: 'stone', frameCol: '#d6cdbb', letterCol: '#1f4a94', bladeBg: '#1f3f94', bladeFg: '#ffffff', bladeText: 'Erste', bladeLit: true, bladeY: 4.2 },
  A1: { display: 'tech', frame: 'modern', frameCol: '#e8e6e2', fasciaCol: '#f4f4f4', letterCol: '#d8232a', litSign: true, bladeBg: '#d8232a', bladeFg: '#ffffff', bladeLit: true },
  // shops/shop-60 (2022): black blade with mint letters; white box with red letters; pink board; pale grey blade
  Douglas: { frame: 'modern', frameCol: '#1a1c1c', fasciaCol: '#141616', letterCol: '#a8e0d8', litSign: true, bladeBg: '#141616', bladeFg: '#a8e0d8', maxSpan: 3 },
  'Gustav Klimt': { label: 'Klimt', frame: 'modern', frameCol: '#e6ddcb', fasciaCol: '#f6f2ea', letterCol: '#c8322a', litSign: true, bladeBg: '#f6f2ea', bladeFg: '#c8322a', bladeText: 'Gustav\nKlimt', bladeLit: true, display: 'gift' },
  'Conditorei Sluka': { label: 'Sluka', bladeBg: '#e0a0a0', bladeFg: '#fff6ee', bladeLit: true, icon: undefined, display: 'sweets', maxSpan: 3 },
  Pandora: { frame: 'modern', frameCol: '#d8d4d0', letterCol: '#2a2a2c', icon: undefined, bladeBg: '#cfcfd6', bladeFg: '#3a3a40' },
  // shops/shop-61 (2020): white blades, grey SWATCH, red Lanz
  Swatch: { label: 'swatch', frame: 'modern', frameCol: '#e2e2e0', fasciaCol: '#f4f4f4', letterCol: '#4a4c50', icon: undefined, litSign: true, bladeBg: '#f4f4f4', bladeFg: '#4a4c50', display: 'watches' },
  Lanz: { frame: 'wood', frameCol: '#8a6a44', letterCol: '#b0282a', fasciaCol: '#f2eadc', awningCol: undefined, bladeBg: '#f6f2ea', bladeFg: '#b0282a' },
  // fashionunited.de (2020): shop off the passage in the Todesco, dark plate with white letters
  Airfield: { frame: 'stone', frameCol: '#d8d4ca', fasciaCol: '#2c2e32', letterCol: '#f4f4f4', litSign: false, awningCol: undefined, bannerCol: undefined, maxSpan: 1 },
  // starbuckseverywhere.net (2012): white letters on the rusticated wall, round green blade sign
  n7104417931: { label: 'Starbucks Coffee', frame: 'modern', frameCol: '#4a4640', fasciaCol: '#a39a88', letterCol: '#ffffff', litSign: true, icon: 'starbucks', iconSize: 0.95, awningCol: undefined, noBlade: true, maxSpan: 3 },
  // thum-schinken.at: brass-framed glazing, script on the glass
  'Thum Schinken': { label: 'Thum Schinkenbar', frame: 'modern', frameCol: '#a8844a', letterCol: '#efe6d2', icon: undefined, awningCol: undefined, display: 'bar', noBlade: true, maxSpan: 2 },
  // heroes/dorotheum/shop-1, 2: bronze letters on the wall
  'Dorotheum Juwelier': { label: 'Dorotheum Juwelier', letters: 'wall', letterCol: '#6a5230', icon: undefined, noBlade: true, maxSpan: 3 },
  // happycow.net, speisekarte.de: closed since 2024
  Rosenberger: { letters: 'none', lit: false, frame: 'modern', frameCol: '#5a5a5a', awningCol: undefined, icon: undefined, display: 'vacant', noBlade: true },
  // shops/shop-62 (2023): black blades with white letters; black awning and blade, red letters
  Liebeskind: { frame: 'modern', frameCol: '#26262a', awningCol: undefined, bladeBg: '#141414', bladeFg: '#f4f4f4', bannerCol: undefined, maxSpan: 3 },
  IWC: { frame: 'modern', frameCol: '#1a1a1a', fasciaCol: '#141414', letterCol: '#f4f4f4', icon: undefined, bladeBg: '#141414', bladeFg: '#f4f4f4' },
  Segafredo: { frame: 'modern', frameCol: '#1a1818', fasciaCol: '#1a1818', letterCol: '#e8303a', litSign: true, icon: undefined, awningCol: '#1c1a1a', awningText: false, bladeBg: '#141414', bladeFg: '#e8303a' },
  // shops/shop-63 (2023): red Liska letters; turquoise and pale awnings
  Liska: { frame: 'modern', frameCol: '#1a1a1a', awningCol: undefined, arched: false, letterCol: '#e03038', bladeBg: '#ece4d4', bladeFg: '#c0222a', bannerCol: undefined, maxSpan: 3 },
  'La Rose': { awningCol: '#3f9aa8', awningText: true, awningTextCol: '#ffffff', arched: false, bannerCol: undefined, noBlade: true },
  'Nägele & Strubell': { frame: 'modern', awningCol: '#cfe0ea', awningText: true, awningTextCol: '#3a4a5a', arched: false, noBlade: true, maxSpan: 4 },
  // shops/shop-64 (2022): black fascias, white letters; shop-68 (2026): bronze Cartier board
  "Tod's": { frame: 'modern', frameCol: '#1a1a1c', fasciaCol: '#141416', letterCol: '#f4f4f4', awningCol: undefined, bannerCol: undefined, bladeBg: '#141416', bladeFg: '#f4f4f4', display: 'shoes', maxSpan: 3 },
  Cartier: { frame: 'stone', frameCol: '#1c1816', fasciaCol: '#3a2618', letterCol: '#efdcae', litSign: false, icon: undefined, arched: false, awningCol: '#ece6d8', awningText: false, noBlade: true, maxSpan: 3 },
  Wagner: { frame: 'modern', frameCol: '#141414', fasciaCol: '#101010', letterCol: '#f4f4f4', litSign: true, icon: undefined, arched: false, awningCol: '#ececec', awningText: false, display: 'watches', maxSpan: 3 },
  'TAG Heuer': { frame: 'modern', frameCol: '#141414', fasciaCol: '#101010', letterCol: '#f4f4f4', litSign: true, icon: undefined, arched: false, awningCol: undefined, noBlade: true },
  // shops/shop-67 (2026): raspberry awnings; cream awnings, silver letters above
  n6280514179: { awningCol: '#c04a68', awningText: true, awningTextCol: '#ffffff', arched: false, icon: undefined, noBlade: true, maxSpan: 4 },
  Hübner: { label: 'Uhrmachermeister Hübner', frame: 'stone', frameCol: '#d8ccb6', fasciaCol: '#e2d8c4', letterCol: '#6a6e74', litSign: false, arched: false, icon: undefined, awningCol: '#efe9dc', awningText: false, noBlade: true, display: 'watches', maxSpan: 4 },
  Pischinger: { frame: 'modern', frameCol: '#e8e2d6', fasciaCol: '#c4242c', letterCol: '#ffffff', arched: false, icon: undefined, awningCol: '#f2efe8', awningText: false, display: 'chocolate', noBlade: true },
  'Jaeger-LeCoultre': { awningCol: '#ece6d8', awningText: false, arched: false, icon: undefined, noBlade: true },
  // shops/shop-69 (2026): white board, pink letters
  'Blu Emoon': { frame: 'modern', frameCol: '#e6e2dc', fasciaCol: '#f4f2ee', letterCol: '#d0508a', arched: false, noBlade: true, maxSpan: 2 },
  // graben Commons views (2018–2023): red square blade; dark-brown board; black board with cream awning
  Högl: { frame: 'modern', bladeBg: '#b0222a', bladeFg: '#ffffff', bladeLit: true, awningCol: undefined, bannerCol: undefined, display: 'shoes' },
  Wellendorff: { fasciaCol: '#3a2a20', letterCol: '#e8d8b0', frameCol: '#3a2a20', icon: undefined, arched: false, noBlade: true, maxSpan: 3 },
  Camper: { frame: 'modern', frameCol: '#1a1a1a', fasciaCol: '#161616', letterCol: '#f4f4f4', arched: false, awningCol: '#ece6d8', awningText: false, display: 'shoes' },
  // shops/shop-50 (2023): black board, white letters
  'Graben-Apotheke "Zum schwarzen Bären"': { label: 'Apotheke', frame: 'modern', frameCol: '#26241f', fasciaCol: '#161616', letterCol: '#ffffff', litSign: true, noBlade: true },
  // shops/shop-52 (2023): blue lit board and awning; brown granite with a pale band
  'Money Exchange': { frame: 'modern', frameCol: '#2a4a94', fasciaCol: '#1f3f94', letterCol: '#ffffff', litSign: true, icon: undefined, awningCol: '#2f4f9a', awningText: false, noBlade: true, maxSpan: 2 },
  'Bank Austria': { frame: 'stone', frameCol: '#7a5a50', fasciaCol: '#d8cfc4', letterCol: '#3a3a3c', bladeBg: '#d8202a', bladeFg: '#ffffff', bladeText: 'BA' },
  // shops/shop-51 (2023), 65, 66 (2022): brown stone, white lit letters, dark-red awning | mint front, blue awnings | navy awnings
  'Tyrolia Buch': { frame: 'stone', frameCol: '#a89480', fasciaCol: '#8a7460', letterCol: '#ffffff', litSign: true, icon: undefined, awningCol: '#8a2430', awningText: false, noBlade: true, maxSpan: 4 },
  'Facultas Dombuchhandlung': { frame: 'modern', frameCol: '#9ccfc2', fasciaCol: '#5f9f92', letterCol: '#ffffff', icon: undefined, awningCol: '#2f7fb0', awningText: false, noBlade: true, maxSpan: 4 },
  'Frey Wille': { frame: 'stone', frameCol: '#d8ccb4', fasciaCol: '#e2d6bc', letterCol: '#7a5a22', icon: undefined, awningCol: '#1f2c48', awningText: true, awningTextCol: '#e8eef4', noBlade: true, maxSpan: 3 },
  // stephansplatz/furn-3, life-3: pale awning; black board with white letters
  Luxardo: { frame: 'stone', awningCol: '#dcd8ce', awningText: true, awningTextCol: '#6a6a6a', noBlade: true },
  Kecksilber: { bladeBg: '#141414', bladeFg: '#f4f4f4', icon: undefined, awningCol: undefined },
  // shops/shop-49 (2023): black carved portal, blue-green awning; black board with lit yellow letters
  'Blumenhaus zum Dom': { label: 'Blumenhaus zum Dom', frame: 'wood', frameCol: '#1c1a18', fasciaCol: '#1c1a18', letterCol: '#e0c890', awningCol: '#2f6f7a', awningText: false, crest: 'center', display: 'florist', noBlade: true, maxSpan: 3 },
  TABAK: { label: 'Tabak', frame: 'wood', frameCol: '#26201a', fasciaCol: '#26201a', letterCol: '#ffe9a0', litSign: true },
  // stephansplatz/furn-11, 5, shop-53: red souvenir boards; black Ellert board, cream awnings; burgundy panels
  'Souvenir Jelesitz': { label: 'Souvenirs', frame: 'modern', frameCol: '#5a4a44', fasciaCol: '#c0202a', letterCol: '#ffffff', litSign: true, awningCol: undefined, noBlade: true },
  'Souvenir outlet': { label: 'Souvenirs', frame: 'modern', frameCol: '#5a4a44', fasciaCol: '#ddd8d0', letterCol: '#c0202a', litSign: true, awningCol: undefined, noBlade: true },
  'Café am Dom': { frame: 'modern', frameCol: '#6a5a4c', fasciaCol: '#e8e2d8', letterCol: '#d9682a', icon: undefined, awningCol: '#d9682a', awningText: false, noBlade: true },
  n948462394: { frame: 'modern', frameCol: '#3a302a', fasciaCol: '#2a2420', letterCol: '#fff6e0', litSign: true, icon: undefined, awningCol: '#ecdcae', awningText: false, bladeBg: '#a8202a', bladeFg: '#ffffff', display: 'chocolate' },
  'Juweliere Ellert': { label: 'Ellert', frame: 'modern', frameCol: '#1a1a1a', fasciaCol: '#141414', letterCol: '#f0f0f0', icon: undefined, awningCol: '#ece4d2', awningText: false, noBlade: true, maxSpan: 3 },
  n7441888592: { label: 'Vitavien', frame: 'modern', frameCol: '#1a1a1a', fasciaCol: '#141414', letterCol: '#f0c040', litSign: true, icon: undefined, awningCol: undefined, display: 'sweets', noBlade: true },
  'World of Souvenirs': { frame: 'stone', frameCol: '#e2ddd2', fasciaCol: '#6a1f3e', letterCol: '#ecc8c0', awningCol: '#e2dace', awningText: false, noBlade: true, maxSpan: 4 },
  // rotenturmstrasse/shop-1 (2025): black granite, black blade with white and red letters
  'House of Souvenirs': { frame: 'stone', frameCol: '#2a2c30', fasciaCol: '#1e2024', letterCol: '#f4f4f4', awningCol: undefined, bladeBg: '#1a1c20', bladeFg: '#ffffff', bladeText: 'House of\nSouvenirs', bladeW: 1.0, bladeH: 1.2, maxSpan: 2 },
  // shops/shop-54 (2025), 55 (2022): gilt letters on black; gold letters above, flags; dark band, yellow-green blade
  'Juwelier Willer': { frame: 'modern', frameCol: '#141414', fasciaCol: '#141414', letterCol: '#d9b45a', icon: undefined, noBlade: true },
  'Steigenberger Hotel Herrenhof': { letters: 'wall', letterCol: '#c9a24a', flags: ['flagAT', 'flagEU'], noBlade: true, maxSpan: 5 },
  Kulturlounge: { frame: 'modern', frameCol: '#1e1c1a', fasciaCol: '#1e1c1a', letterCol: '#f0ece4', icon: undefined, bladeBg: '#c2be2a', bladeFg: '#ffffff', bladeText: 'Grafenegg', display: 'bar', maxSpan: 3 },
  // shops/shop-56 (2021): tins in rows on a dark wall
  Nuri: { frame: 'modern', frameCol: '#26282e', display: 'tins', noBlade: true },
  // shops/shop-70 (2026), neuer-markt/1, shop-3: red board; white band with black letters; black boards
  Tumi: { frame: 'modern', frameCol: '#e8e6e2', fasciaCol: '#b8202a', letterCol: '#ffffff', litSign: true, awningCol: undefined, bannerCol: undefined, noBlade: true, display: 'bags' },
  Flamm: { frame: 'modern', frameCol: '#26241f', fasciaCol: '#f4f2ec', letterCol: '#141414', litSign: false, awningCol: undefined, bannerCol: undefined, noBlade: true, maxSpan: 4 },
  'Noa Diamonds': { frame: 'modern', frameCol: '#1a1a1c', fasciaCol: '#141416', letterCol: '#c9a66a', icon: undefined, noBlade: true },
  Koni: { frame: 'modern', frameCol: '#1a1a1c', fasciaCol: '#141416', letterCol: '#f4f4f4', icon: undefined, noBlade: true },
  // kohlmarkt/11, furn-7, furn-9 (2022, 2023)
  Fendi: { frame: 'stone', frameCol: '#cbbfa8', fasciaCol: '#4a3826', letterCol: '#ffffff', litSign: true, awningCol: undefined, bannerCol: undefined, bladeBg: '#141414', bladeFg: '#ffffff' },
  Breitling: { frame: 'modern', frameCol: '#141414', fasciaCol: '#141414', letterCol: '#f2c62e', icon: undefined, bladeBg: '#141414', bladeFg: '#f2c62e' },
  'Tiffany & Company': { label: 'Tiffany & Co.', frame: 'modern', frameCol: '#1a2024', fasciaCol: '#1a2024', letterCol: '#ffffff', litSign: true, icon: undefined, bannerCol: '#7fd4ce', noBlade: true },
  Mohilla: { frame: 'modern', frameCol: '#c08a3a', fasciaCol: '#c08a3a', letterCol: '#ffffff', litSign: true },
  Burberry: { frame: 'modern', frameCol: '#141414', fasciaCol: '#141414', letterCol: '#d9b45a', awningCol: undefined, bannerCol: undefined, noBlade: true },
  Bvlgari: { frame: 'modern', frameCol: '#141414', fasciaCol: '#141414', letterCol: '#f4f4f4', bladeBg: '#141414', bladeFg: '#f4f4f4', bannerCol: undefined },
  Zegna: { bannerCol: '#1d1c1f' },
  // kohlmarkt/10, furn-4, furn-5: black oval; gold on black, terracotta awning; blue spectacles sign
  Chopard: { icon: undefined, bladeBg: '#141414', bladeFg: '#d9b45a' },
  'Loro Diana': { label: 'Loro Piana', frame: 'stone', frameCol: '#c9bfac', fasciaCol: '#2a2622', letterCol: '#d9a86a', awningCol: '#a8604a', awningText: false, bladeBg: '#141414', bladeFg: '#e0a870', bannerCol: undefined },
  'Optik Pillwein': { label: 'Pillwein', icon: 'spectacles', iconSize: 0.95, noBlade: true },
  // graben/f6282a view (2026): black boards, gilt letters
  Dior: { frame: 'modern', frameCol: '#16181a', fasciaCol: '#121416', letterCol: '#e8c87a', litSign: true, awningCol: undefined, bannerCol: undefined, noBlade: true, maxSpan: 3 },
  // shops/shop-71 (2026): black frames, cream band with black letters, black blade
  Akris: { frame: 'modern', frameCol: '#141414', fasciaCol: '#ece4d2', letterCol: '#141414', litSign: false, awningCol: undefined, bannerCol: undefined, bladeBg: '#141414', bladeFg: '#f4f4f4', maxSpan: 3 },
  // Panoramax views of Kärntner Ring (2022): gilt letters on dark glass
  'Hemps Vienna': { frame: 'modern', frameCol: '#1c1c1a', fasciaCol: '#1c1c1a', letterCol: '#d9b45a' },
  // rotenturmstrasse/shop-2: yellow front
  "L'Occitane": { frame: 'modern', frameCol: '#e0b030', fasciaCol: '#f0c040', letterCol: '#2a2420' },
  // logo colours from the firms' own sites, fronts not seen
  n3934357808: { fasciaCol: '#f6f2ea', letterCol: '#b88a3a' },
  'The Body Shop': { label: 'Body Shop', fasciaCol: '#0c4a3c', letterCol: '#f4f4f0' },
  'Blue Tomato': { fasciaCol: '#f2f2f2', letterCol: '#141414', bladeBg: '#1a9ae0', bladeFg: '#ffffff' },
  Lush: { frame: 'modern', fasciaCol: '#141414', letterCol: '#ffffff' },
  Samsonite: { frame: 'modern', fasciaCol: '#0f4a8c', letterCol: '#ffffff' },
  IQOS: { frame: 'modern', fasciaCol: '#f4f4f4', letterCol: '#1f9aa0' },
  n2617056382: { letterCol: '#f4f1ea', fasciaCol: '#c41e36' },
  Ströck: { fasciaCol: '#5a3418', letterCol: '#f0cc20' },
  Veggiezz: { fasciaCol: '#e8742a', letterCol: '#ffffff' },
  'Zanoni & Zanoni': { label: 'Zanoni', fasciaCol: '#e49ac4', letterCol: '#1f5aa8' },
  'Plachuttas neuer markt': { label: 'Plachutta', fasciaCol: '#10381f', letterCol: '#f4f1ea', icon: undefined },
  Platzhirsch: { letterCol: '#d8303a' },
  // short forms where the front is one bay wide
  'GALOP Parfum': { label: 'Galop' },
  Graben: { label: 'Graben Hotel' },
  'YOU im Le Mérdien': { label: 'YOU im Le Méridien' },
  'Hublot Boutique': { label: 'Hublot' },
  'Thomas Hilfiger': { label: 'Hilfiger' },
  'Pension Nossek': { label: 'Nossek' },
  'René Steinmetz': { label: 'Steinmetz' },
  'Algorithmic Perumery': { label: 'Algorithmic Perfumery' },
  Triumpf: { label: 'Triumph' },
  Bulgari: { label: 'Bvlgari' },
  'Issey Miyake; Y3; Yamamoto': { label: 'Issey Miyake' },
  Magenta: { display: 'tech' },
  'Pink Mobile': { display: 'tech' },
  Tabaktrafik: { display: 'tobacco' },
  'Planet Vienna Gifts & Souvenirs': { label: 'Planet Vienna' },
  'Cheese & More by Henri Willig': { label: 'Henri Willig' },
  'Œsterreichische Werkstætten': { label: 'Österr. Werkstätten' },
  'Belgian Waffles & French Crêpes': { label: 'Waffles' },
  '1., Phone Store': { label: 'Phone Store' },
  'la Stella Wien': { label: 'Stella' },
  'Galerie Karl Hagenauer': { label: 'Hagenauer' },
  'Galerie Febella': { label: 'Febella' },
  'Die Feinkosterei Schwarz-Hirsch': { label: 'Feinkosterei' },
  'House of Presents': { label: 'Presents' },
  'Brioche und Brösel': { label: 'Brioche' },
  'Wiener Würstelstand': { label: 'Würstelstand' },
  // Steffl: small signs over the entrance, as in the 2020s
  ...Object.fromEntries(
    [['Mythos Mozart', '#232a4d'], ['Shoes', '#a52a3e'], ['Kids World', '#a52a3e'], ['Accessories', '#a52a3e']].map(([n, paint]) => [
      `hero:${n}`,
      { letters: 'none', lit: false, bladeBg: paint, bladeFg: '#f6f3f0', bladeLit: true, bladeW: 1.5, bladeH: 0.85, bladeY: 10.2, bladeText: n.toUpperCase().replace(' ', '\n') } as Partial2,
    ])
  ),
  // commons: Generalihof 64121 in A-1010 Wien.jpg — Graben 13: white wall with gilt letters, black windows in reddish stone frames
  'Anton Heldwein': { label: 'Heldwein', frame: 'stone', frameCol: '#e9e5dd', sashCol: '#2b231c', letterCol: '#a8843c', display: 'jewelry', noBlade: true, awningCol: undefined, arched: false, maxSpan: 2 },
  // commons: E. Braun & Co. Am Graben 8 Spiegelgasse in Wien.JPG — the portal of the old outfitter: green-black marble, bronze frames
  n2773679894: { frame: 'stone', frameCol: '#2b3732', fasciaCol: '#232d2a', letterCol: '#c9a04c', display: 'fashion', noBlade: true, awningCol: undefined, arched: false, maxSpan: 5 },
  // commons: Generalihof 64121 in A-1010 Wien.jpg — pale grey stone front, dark letters
  Coccinelle: { frame: 'stone', frameCol: '#c9ccce', fasciaCol: '#c9ccce', sashCol: '#2c2c2e', letterCol: '#2b2b2b', display: 'bags', noBlade: true, awningCol: undefined, arched: false, maxSpan: 1 },
  // commons: Wien 01 Bognergasse b.jpg — tall black openings in grey stone, white letters
  Prada: { frame: 'stone', frameCol: '#8f8a82', fasciaCol: '#151515', letterCol: '#f4f4f2', display: 'fashion', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Wien 01 Bognergasse a.jpg — black fascia with pale metal letters, grey awnings
  n3878472806: { frame: 'modern', frameCol: '#1c1a17', fasciaCol: '#1c1a17', letterCol: '#e4dcc8', display: 'bags', awningCol: '#8d8b88', noBlade: true, maxSpan: 3 },
  // commons: Tuchlaubenhof, Tuchlauben 7, 7a Wien.JPG — black fascia, gold letters
  'Miu Miu': { frame: 'modern', frameCol: '#171614', fasciaCol: '#171614', letterCol: '#d8b765', display: 'bags', noBlade: true, awningCol: undefined, maxSpan: 3 },
  // commons: Tuchlaubenhof, Tuchlauben 7, 7a Wien.JPG — black glass front, white sign
  'Emporio Armani': { frame: 'modern', frameCol: '#15171b', fasciaCol: '#15171b', letterCol: '#f4f4f4', display: 'fashion', noBlade: true, awningCol: undefined, maxSpan: 3 },
  // commons: Wien 01 Bognergasse b.jpg — red script on the stone wall, white awning
  n549357084: { frame: 'modern', frameCol: '#d9cfbd', letters: 'wall', letterCol: '#a02a2c', display: 'cafe', awningCol: '#f1e9e6', awningText: false, noBlade: true, maxSpan: 2 },
  // commons: Operngasse23.jpg — black front, white letters
  Malowan: { frame: 'modern', frameCol: '#1d1c1c', fasciaCol: '#1d1c1c', letterCol: '#f2f0ea', display: 'fashion', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Wien 01 Spiegelgasse 06 a.jpg — dark windows in the stone front, white blade with a red star
  'Rahimi & Rahimi': { frame: 'stone', frameCol: '#6b6358', fasciaCol: '#6b6358', letterCol: '#f0ece2', display: 'antiques', awningCol: undefined, bladeBg: '#ece9e3', bladeFg: '#a8323a', maxSpan: 3 },
  // commons: Wien 01 Spiegelgasse 13 a.jpg — black glass fascia with gilt script, black display case
  'Schneiderei + Zubehör - Felke': { label: 'Schneiderzugehör', frame: 'modern', frameCol: '#1b1b1a', fasciaCol: '#1b1b1a', letterCol: '#d9b75e', display: 'gift', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // kartaview 2080327193 — white light board with red letters
  'Burg Kino': { frame: 'modern', frameCol: '#2a2b2d', fasciaCol: '#f3f1ea', letterCol: '#c5202b', display: 'cinema', litSign: true, noBlade: true, awningCol: undefined, maxSpan: 2 },
  // kartaview 2080331225 — Burgring 1: black fascia, gilt letters
  Burgverlag: { label: 'Antiquariat', frame: 'modern', frameCol: '#1c1b1a', fasciaCol: '#1c1b1a', letterCol: '#d1ab57', display: 'books', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Wien Palais Dietrichstein an der Dorotheergasse.jpg — red-brown wood with arched windows, gilt letters on black glass
  'Musikhaus Doblinger': { label: 'Musikverlag Doblinger', frame: 'wood', frameCol: '#5a2f1f', fasciaCol: '#1d1a17', letterCol: '#d6b45c', display: 'books', arched: true, noBlade: true, awningCol: undefined, maxSpan: 3 },
  // commons: GrabenHotel1.JPG, Dorotheergasse 5-IMG 2582.JPG — dark red windows, red awning and blade lettered in white
  'Trattoria Santo Stefano': { frame: 'wood', frameCol: '#7d2023', fasciaCol: '#e9e2d2', letterCol: '#7d2023', display: 'restaurant', awningCol: '#7f2129', awningText: true, awningTextCol: '#f4efe6', bladeBg: '#8a1f27', bladeFg: '#f6f1e8', maxSpan: 4 },
  // commons: Engel-Apotheke Wien.JPG — white front with gold letters over an arched opening of dark red wood
  'Zum weißen Engel': { label: 'Engel-Apotheke', frame: 'wood', frameCol: '#4e2321', letters: 'wall', letterCol: '#a98a3e', display: 'pharmacy', arched: true, noBlade: true, awningCol: undefined, maxSpan: 1 },
  // commons: Wien 01 Seilergasse b.jpg — black fascia, yellow blade with the black gable cross
  n394053174: { label: 'Raiffeisen', frame: 'modern', frameCol: '#232323', fasciaCol: '#232323', letterCol: '#f7e017', display: 'bank', awningCol: undefined, bladeBg: '#f7e017', bladeFg: '#141414', bladeText: 'X', maxSpan: 2 },
  // commons: Wien 01 Milchgasse a.jpg — cream awnings lettered PM in grey
  n3878474607: { frame: 'modern', frameCol: '#cfc7b4', letters: 'none', letterCol: '#8d8a84', display: 'fashion', awningCol: '#e9e3d4', awningText: true, awningTextCol: '#8d8a84', noBlade: true, maxSpan: 2 },
  // commons: Wien 01 Schauflergasse a.jpg — white rusticated wall, round gilt sign on a black bracket
  'Zum alten Hofkeller': { frame: 'wood', frameCol: '#2d2a26', letters: 'none', letterCol: '#2d2a26', display: 'restaurant', bladeBg: '#c9a548', bladeFg: '#2a2118', awningCol: undefined, maxSpan: 1 },
  // commons: Wien 01 Spiegelgasse 10 a.jpg — dark brown front with a blue band
  Orpheas: { frame: 'wood', frameCol: '#54412f', fasciaCol: '#2f3a63', letterCol: '#e8e2d2', display: 'restaurant', noBlade: true, awningCol: undefined, maxSpan: 4 },
  // commons: WienNaglergasse7.JPG — arched stone openings, red flags with a black diamond
  'Black Diamond': { frame: 'stone', frameCol: '#a99a80', letters: 'none', letterCol: '#1a1a1a', display: 'fashion', arched: true, bladeBg: '#c3272f', bladeFg: '#151515', awningCol: undefined, maxSpan: 2 },
  // commons: ViennaNaglergasse28.JPG — dark grey front (then prodomo), white letters
  'höttges Windows': { frame: 'modern', frameCol: '#33343a', fasciaCol: '#33343a', letterCol: '#f0f0ee', display: 'gift', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // petersplatz/1.jpg — violet-blue fascia with white letters, blade of the same colour
  'le parfum': { frame: 'modern', frameCol: '#2a2460', fasciaCol: '#2f2874', letterCol: '#f2ecd8', display: 'beauty', bladeBg: '#3a33a0', bladeFg: '#f4f2ea', awningCol: undefined, maxSpan: 2 },
  // petersplatz/1.jpg — wine-red panel lettered in white over the window
  'Robbe & Berking - Silber': { label: 'Robbe & Berking', frame: 'modern', frameCol: '#2a1a1c', fasciaCol: '#7c1c33', letterCol: '#f0e9e4', display: 'jewelry', noBlade: true, awningCol: undefined, maxSpan: 1 },
  // spiegelgasse/furn-1.jpg — black steel-and-glass front, cream awning edge with dark script
  'Bonbonnière Tagesbar': { label: 'Bonbonnière', frame: 'modern', frameCol: '#25272a', fasciaCol: '#ece6d6', letterCol: '#2b2622', display: 'bar', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // braeunerstrasse/1.jpg — cream blade with black lettering
  Steiff: { frame: 'modern', frameCol: '#3a3632', letterCol: '#f0ece2', display: 'gift', bladeBg: '#ece5d2', bladeFg: '#1d1b19', awningCol: undefined, maxSpan: 2 },
  // naglergasse/1.jpg, naglergasse/2.jpg — green blade with white letters
  Pulloveria: { frame: 'modern', frameCol: '#3a3632', letterCol: '#f0ece2', display: 'fashion', bladeBg: '#1f7a4a', bladeFg: '#f4f6f0', awningCol: undefined, maxSpan: 2 },
  // commons: Operngasse 4.jpg — black fascia with orange-gold script
  'Elite Tours Reisebüro GesmbH': { label: 'Elite Tours', frame: 'modern', frameCol: '#1e1b18', fasciaCol: '#1e1b18', letterCol: '#e0942f', display: 'gift', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Operngasse 4.jpg — cream fascia with black letters
  n6331569615: { frame: 'modern', frameCol: '#4a4641', fasciaCol: '#ece8dd', letterCol: '#1f1e1c', display: 'shoes', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: 20231222.Wien.Spiegelgasse.-01.jpg — gilt letters on the grey wall, mint-green shutters
  'Alte Leopoldsapotheke': { frame: 'wood', frameCol: '#8fbca0', letters: 'wall', letterCol: '#b08d3c', display: 'pharmacy', awningCol: undefined, maxSpan: 5 },
  // commons: 20231222.Wien.Spiegelgasse.-02.jpg — yellow wall over a dark green plinth, black letters on the wall, arched windows
  Kettner: { frame: 'stone', frameCol: '#e6d488', letters: 'wall', letterCol: '#1d1d1b', display: 'fashion', arched: true, noBlade: true, awningCol: undefined, maxSpan: 4 },
  // commons: 20231222.Wien.Spiegelgasse.-01.jpg — dark grey front, pale gold letters on black
  'Sylvia Kovacek - Fine Art Vienna': { label: 'Glas Sylvia Kovacek', frame: 'modern', frameCol: '#55595c', fasciaCol: '#1d1e1f', letterCol: '#e3d3a0', display: 'antiques', noBlade: true, awningCol: undefined, maxSpan: 3 },
  // commons: Wien 01 Dorotheergasse a.jpg — white wall with arched openings, red blade lettered in white
  'Teppichatelier Farahan': { frame: 'stone', frameCol: '#d9d9cf', letters: 'none', letterCol: '#f4f0ea', display: 'antiques', arched: true, bladeBg: '#b5332f', bladeFg: '#f4f0ea', bladeText: 'TEPPICH', awningCol: undefined, maxSpan: 2 },
  // commons: Wien 01 Dorotheergasse a.jpg — dark steel front, navy blade with white letters
  "Nightfly's American Bar": { frame: 'modern', frameCol: '#2a2d31', fasciaCol: '#2a2d31', letterCol: '#e8e8e4', display: 'bar', bladeBg: '#1f2c5c', bladeFg: '#f2f2f0', bladeText: 'BAR', awningCol: undefined, maxSpan: 2 },
  // commons: Wien 01 Führichgasse a.jpg — orange-brown wood frames, purple panels with white letters
  Marrionaud: { label: 'Marionnaud', frame: 'wood', frameCol: '#93562f', fasciaCol: '#5b2a5e', letterCol: '#f4f0f4', display: 'beauty', bladeBg: '#5b2a5e', bladeFg: '#f4f0f4', awningCol: undefined, maxSpan: 3 },
  // commons: 20250502 Kleeblattgasse 11-13 Vienna.jpg — ochre banded wall, patinated copper awnings
  'Blumen Engelmann': { frame: 'stone', frameCol: '#e3dccb', letters: 'none', letterCol: '#2b2b2b', display: 'florist', noBlade: true, awningCol: '#74968a', awningText: false, maxSpan: 3 },
  // commons: Wien 01 Bräunerstraße a.jpg — gilt letters on the cream wall
  'Galerie Hofstätter': { frame: 'stone', frameCol: '#dcd2bc', letters: 'wall', letterCol: '#b18a3a', display: 'antiques', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Wien 01 Lobkowitzplatz a.jpg — shop in the yellow corner house, black banner with gold letters
  Freywille: { frame: 'modern', frameCol: '#8f7a3a', fasciaCol: '#1d1c1a', letterCol: '#d8b45c', display: 'jewelry', bladeBg: '#17181c', bladeFg: '#d8b45c', awningCol: undefined, maxSpan: 2 },
  // commons: Kohlmarkt Wien at night 2022-08-08 04.jpg — cream board with dark letters
  'Il Tempo': { frame: 'wood', frameCol: '#3b2f25', letterCol: '#ece2c8', display: 'restaurant', bladeBg: '#ece2c8', bladeFg: '#2a2320', awningCol: undefined, maxSpan: 2 },
  // commons: Kohlmarkt Wien at night 2022-08-08 04.jpg, Wien 01 Neubadgasse a.jpg — black board with cream letters, blue parasols
  Levante: { frame: 'modern', frameCol: '#b9b1a0', fasciaCol: '#1f1d1b', letterCol: '#ece2c8', display: 'restaurant', bladeBg: '#1f1d1b', bladeFg: '#ece2c8', awningCol: undefined, maxSpan: 2 },
  // commons: Haus-Himmelpfortgasse 11-01.jpg — plain grey wall with arched openings, wrought black sign
  n957695903: { label: 'Eisgrotte', frame: 'stone', frameCol: '#b9b6ae', letters: 'none', letterCol: '#1d1d1b', display: 'cafe', arched: true, bladeBg: '#d8d4ca', bladeFg: '#1d1d1b', bladeText: 'EIS GROTTE', awningCol: undefined, maxSpan: 1 },
  // commons: Himmelpfortgasse 15 Ansicht 2.jpg — black letters on the stone wall, black shutters, green sign on a wrought bracket
  Kuckuck: { frame: 'stone', frameCol: '#c9bb92', letters: 'wall', letterCol: '#1f2322', display: 'restaurant', bladeBg: '#2f5a3a', bladeFg: '#e9d98a', awningCol: undefined, maxSpan: 1 },
  // commons: Annagasse Hotel Römischer Kaiser 1.jpg — gilt letters on the pink wall, red flag
  'Römischer Kaiser': { label: 'Hotel Römischer Kaiser', frame: 'stone', frameCol: '#d9b08e', letters: 'wall', letterCol: '#b8904a', display: 'hotel', noBlade: true, awningCol: undefined, flags: ['flagRed'], maxSpan: 2 },
  // commons: Annagasse 10.JPG — green blade with yellow letters
  'Ristorante Sole': { frame: 'stone', frameCol: '#d9d3c4', letterCol: '#c9a83a', display: 'restaurant', bladeBg: '#1f6a3c', bladeFg: '#f2d63a', bladeText: 'SOLE', awningCol: undefined, maxSpan: 3 },
  // commons: Bäckerstr 6.jpg — white arches in the ochre wall, teal awnings with gilt script, dark red doors
  n3707663429: { frame: 'wood', frameCol: '#5a2422', letters: 'none', letterCol: '#d9b45a', arched: true, display: 'restaurant', awningCol: '#17686a', awningText: true, awningTextCol: '#e0c070', noBlade: true, maxSpan: 1 },
  // commons: Haus-Wollzeile 5-01.jpg — dark green passage portal and blade with white letters
  n1426806930: { frame: 'wood', frameCol: '#1c3a2c', letterCol: '#f2f0e6', display: 'restaurant', bladeBg: '#1d4a38', bladeFg: '#f4f2ea', awningCol: undefined, maxSpan: 1 },
  // commons: Haus-Wollzeile 9-01.jpg — brown wood, dark brown fascia with gilt letters
  n956430055: { label: 'Hofzuckerbäcker L. Heiner', frame: 'wood', frameCol: '#6a3a22', fasciaCol: '#2e211b', letterCol: '#c9a258', display: 'sweets', noBlade: true, awningCol: undefined, maxSpan: 3 },
  // commons: Haus-Schulerstraße 6-01.jpg — arched openings in the grey wall, dark violet board with white letters
  n957695900: { label: 'Café Porta Bar', frame: 'stone', frameCol: '#c4c2ba', fasciaCol: '#2b2a3a', letterCol: '#f0eef2', arched: true, display: 'cafe', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Krugerstrasse 11.jpg — black wrought porch with white gothic letters
  'Hotel Zur Wiener Staatsoper': { label: 'Zur Wiener Staatsoper', frame: 'stone', frameCol: '#dcc48e', letters: 'none', letterCol: '#f0eee6', display: 'hotel', noBlade: true, canopyCol: '#1d1d1d', canopyTextCol: '#f0eee6', canopyDepth: 1.2, flags: ['flagAT', 'flagDE', 'flagEU'], maxSpan: 1 },
  // panoramax 413d6bbc — glass front below the dark brown wall, bronze letters, grey striped awning at the door
  Topazz: { label: 'Hotel Topazz', frame: 'modern', frameCol: '#1d1918', fasciaCol: '#1d1918', letterCol: '#a8845a', display: 'hotel', awningCol: '#8b8b8b', awningStripes: true, awningText: false, noBlade: true, maxSpan: 4 },
  // panoramax d7c96396 — black front, white letters
  Snipes: { frame: 'modern', frameCol: '#151515', fasciaCol: '#151515', letterCol: '#f4f4f4', display: 'shoes', litSign: true, noBlade: true, awningCol: undefined, maxSpan: 4 },
  // commons: Haus-Weihburggasse 8-01.jpg — green gothic letters on the grey ashlar, white shield
  'Original Salzburger': { label: 'Trachtenoutlet', frame: 'stone', frameCol: '#b7b3a4', letters: 'wall', letterCol: '#2a6a40', display: 'fashion', bladeBg: '#eef0ee', bladeFg: '#1f2a3a', bladeText: 'ORIG. SALZBURGER', awningCol: undefined, maxSpan: 1 },
  // commons: Haus-Weihburggasse 3-01.jpg — iron and glass canopy over the brown door
  'Hotel Kaiserin Elisabeth': { frame: 'wood', frameCol: '#5a3a26', letters: 'none', letterCol: '#d9b45a', display: 'hotel', canopyCol: '#5f7a78', canopyTextCol: '#e8e4d4', canopyDepth: 1.8, noBlade: true, awningCol: undefined, maxSpan: 1 },
  // commons: Haus-Weihburggasse 16-01.jpg — black-green wooden front, gilt letters
  'Antiquariat, Bücher, Curiositäten': { label: 'Aichinger, Bernhard & Comp.', frame: 'wood', frameCol: '#1b211c', fasciaCol: '#1b211c', letterCol: '#c9a24a', display: 'books', noBlade: true, awningCol: undefined, maxSpan: 3 },
  // commons: Schuhwerkstätte Petkov, Wien.jpg — red-brown wood, black board with yellow gothic letters, brown awnings
  Schureperaturen: { label: 'Schuhwerkstätte', frame: 'wood', frameCol: '#4a1f1a', fasciaCol: '#1c1d1c', letterCol: '#e0c23a', display: 'shoes', awningCol: '#6a5550', awningText: false, bladeBg: '#17181a', bladeFg: '#d9b45a', maxSpan: 2 },
  // commons: Haus-Tuchlauben 21-01.jpg — black glass front, white letters
  'Cor interlübke': { label: 'COR interlübke', frame: 'modern', frameCol: '#17191a', fasciaCol: '#17191a', letterCol: '#f4f4f4', display: 'gift', noBlade: true, awningCol: undefined, maxSpan: 4 },
  // commons: Tuchlauben 19.jpg — blue and orange board over an arched opening in the white wall
  Bildermacher: { label: 'BILDERmacher', frame: 'stone', frameCol: '#dfe0de', fasciaCol: '#2a4a86', letterCol: '#e2703a', arched: true, display: 'art', noBlade: true, awningCol: undefined, maxSpan: 1 },
  // commons: Goldschmiedgasse 6-IMG 9498.JPG — black panels with white and yellow letters
  'Mountainshop Salewa Dynafit': { label: 'SALEWA', frame: 'modern', frameCol: '#151515', fasciaCol: '#151515', letterCol: '#e8d21f', display: 'fashion', noBlade: true, awningCol: undefined, maxSpan: 1 },
  // commons: Krugerstr4.jpg — black fascia, white letters
  'Musik Müller': { frame: 'modern', frameCol: '#222322', fasciaCol: '#222322', letterCol: '#ecebe6', display: 'music', noBlade: true, awningCol: undefined, maxSpan: 3 },
  // commons: Krugerstrasse 17.jpg — navy awning with white letters
  'Orth Blau': { frame: 'modern', frameCol: '#23262c', letterCol: '#f2f2f0', letters: 'none', display: 'fashion', awningCol: '#26344a', awningText: true, awningTextCol: '#f2f2f0', noBlade: true, maxSpan: 1 },
  // commons: Krugerstrasse 17.jpg — black fascia, pale letters
  'Michael Schwab': { frame: 'modern', frameCol: '#1d1d1c', fasciaCol: '#1d1d1c', letterCol: '#e6e0d0', display: 'art', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Annagasse 16.JPG — black board with gilt letters on the grey-green front
  'Christian M. Nebehay': { frame: 'stone', frameCol: '#c3cdc2', fasciaCol: '#1f1e1c', letterCol: '#d0aa52', display: 'books', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Reflection of Flanagans Irish Pub (Vienna, Austria) 01.jpg — dark green arched wood, green awnings, gold letters
  Flanagans: { label: 'Flanagans Irish Pub', frame: 'wood', frameCol: '#17402f', fasciaCol: '#17402f', letterCol: '#d9b45a', arched: true, display: 'bar', awningCol: '#1d5a3c', awningText: false, noBlade: true, maxSpan: 1 },
  // commons: HypobankVorarlberg in Vienna.JPG — dark glass between white piers, blue blade
  'Hypo-Bank Vorarlberg': { label: 'Hypo Vorarlberg', frame: 'modern', frameCol: '#26292c', fasciaCol: '#26292c', letterCol: '#f2f4f8', display: 'bank', bladeBg: '#1f4fa8', bladeFg: '#ffffff', bladeText: 'HYPO', bladeW: 1.1, bladeH: 1.9, awningCol: undefined, maxSpan: 4 },
  // commons: Brandstätte 05.JPG — dark blue awning, white letters
  n4141815829: { label: 'Villeroy & Boch', frame: 'modern', frameCol: '#4a4038', letters: 'none', letterCol: '#f2f2f2', display: 'gift', awningCol: '#1f3566', awningText: true, awningTextCol: '#f2f2f2', noBlade: true, maxSpan: 2 },
  // commons: Rotenturmstrasse 21.jpg — black fascia with white-rimmed name plates
  'Bärenland': { frame: 'modern', frameCol: '#171717', fasciaCol: '#171717', letterCol: '#f2f2f0', display: 'sweets', noBlade: true, awningCol: undefined, maxSpan: 3 },
  // commons: Comics Hutterer - panoramio.jpg — black board framed in yellow, yellow and red lit letters
  'Comics Hutterer': { label: 'COMICS Hutterer', frame: 'modern', frameCol: '#15181d', fasciaCol: '#131313', letterCol: '#f5c81e', litSign: true, display: 'gift', noBlade: true, awningCol: undefined, maxSpan: 3 },
  // commons: Rotenturmstrasse 19.jpg — black fascia with red script
  Alligator: { frame: 'modern', frameCol: '#2a2222', fasciaCol: '#2a2222', letterCol: '#c8352c', display: 'bags', noBlade: true, awningCol: undefined, maxSpan: 1 },
  // commons: Fleischmarkt 12.jpg — black fascia over stone piers, white panels lettered in dark violet
  Footsteps: { frame: 'stone', frameCol: '#cfc3a8', fasciaCol: '#e8e6e6', letterCol: '#4a3a52', display: 'shoes', noBlade: true, awningCol: undefined, maxSpan: 1 },
  // commons: Sonnenfelsgasse 3 Ansicht 2.JPG — dark gothic letters on the grey wall, white lantern sign
  'Zwölf Apostelkeller': { frame: 'stone', frameCol: '#b8b2a6', letters: 'wall', letterCol: '#3a2f28', display: 'restaurant', bladeBg: '#ecebe4', bladeFg: '#1f1f1d', awningCol: undefined, maxSpan: 1 },
  // commons: Grillparzerhof.jpg — grey-brown striped stone, dark letters
  Wrenkh: { frame: 'stone', frameCol: '#8f8078', fasciaCol: '#8f8078', letterCol: '#231f1d', display: 'restaurant', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Grillparzerhof.jpg — black front, gilt letters over a gilt grille
  Reny: { frame: 'modern', frameCol: '#1b1b1a', fasciaCol: '#1b1b1a', letterCol: '#c0a062', display: 'hair', noBlade: true, awningCol: undefined, maxSpan: 1 },
  // commons: Grillparzerhof.jpg — black front with a gilt board, round white blade
  'City Pension': { label: 'Pension City', frame: 'modern', frameCol: '#1f1d1a', fasciaCol: '#a08345', letterCol: '#2a2318', display: 'hotel', bladeBg: '#f0f0ee', bladeFg: '#1a1a1a', awningCol: undefined, maxSpan: 1 },
  // commons: Wien 01 Ankerhof c.jpg — red awning with white script
  Joma: { frame: 'stone', frameCol: '#d8d2c4', letters: 'none', letterCol: '#f4f0ea', display: 'restaurant', awningCol: '#b7262c', awningText: true, awningTextCol: '#f4f0ea', noBlade: true, maxSpan: 4 },
  // commons: Wien 01 Walfischgasse 07 a.jpg — dark letters on the white wall, dark green bow window
  'Plachuttas Gasthaus zur Oper': { label: 'Plachuttas GASTHAUS zur OPER', frame: 'wood', frameCol: '#1f332b', letters: 'wall', letterCol: '#4a4844', display: 'restaurant', arched: true, noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Wien 01 Schulerstraße a.jpg — green canopy over the hotel door
  Domizil: { label: 'Hotel Domizil', frame: 'stone', frameCol: '#c9c2b0', letters: 'none', letterCol: '#f0e8d0', display: 'hotel', canopyCol: '#2a7a4a', canopyTextCol: '#f0e8c8', canopyDepth: 1.6, noBlade: true, awningCol: undefined, maxSpan: 2 },
  // panoramax d5c6b5f3; commons: At Vienna 2025 112.jpg — dark glass in the great arch, white letters, yellow-green awnings
  n3811363936: { label: 'LUGECK', frame: 'modern', frameCol: '#23302c', fasciaCol: '#1b1c1b', letterCol: '#f4f4f0', display: 'restaurant', awningCol: '#a9b25a', awningText: false, noBlade: true, maxSpan: 4 },
  // commons: Wien, die Ertlgasse.jpg — dark script on the grey wall
  n5098580422: { frame: 'stone', frameCol: '#b9b6b0', letters: 'wall', letterCol: '#4a4a4c', display: 'food', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Wien, die Ertlgasse.jpg — grey letters on the pale fascia
  Ferman: { frame: 'modern', frameCol: '#4a4644', fasciaCol: '#cbbfb4', letterCol: '#5a5456', display: 'fashion', noBlade: true, awningCol: undefined, maxSpan: 3 },
  // commons: Johannesgasse - 1.jpeg — black board with white gothic letters
  "s' Müllerbeisl": { frame: 'wood', frameCol: '#191a18', fasciaCol: '#191a18', letterCol: '#ecece6', display: 'restaurant', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Haus-Schellinggasse 5-01.jpg — grey-brown awning over arched openings, orange light box
  'Huth Gastwirtschaft': { label: 'huth', frame: 'stone', frameCol: '#cfbf94', letters: 'none', letterCol: '#c0392b', arched: true, display: 'restaurant', awningCol: '#9a8f8a', awningText: true, awningTextCol: '#c0392b', bladeBg: '#e08a3a', bladeFg: '#3a2418', bladeLit: true, bladeText: 'huth', bladeW: 1.2, bladeH: 0.8, maxSpan: 1 },
  // commons: Haus-Schönlaterngasse 7-01.jpg — grey wall, grey letters on a white band, white frames
  'Georg Fritsch Antiquariat Bernhard Steiner': { label: 'Antiquariat & Buchhandlung', frame: 'wood', frameCol: '#ecebe8', fasciaCol: '#e6e6e4', letterCol: '#7a7672', display: 'books', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Haus-Wollzeile 22-01.jpg — black boards with white letters
  Kaos: { label: 'KAOS', frame: 'modern', frameCol: '#191919', fasciaCol: '#191919', letterCol: '#ededeb', display: 'bags', bladeBg: '#141414', bladeFg: '#ededeb', awningCol: undefined, maxSpan: 2 },
  // commons: Haus-Wollzeile 22-01.jpg — black boards with a white panel lettered in brown script
  'Berger Confiserie': { label: 'Berger', frame: 'modern', frameCol: '#1d1a19', fasciaCol: '#ebe6e0', letterCol: '#7a4a32', display: 'sweets', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Haus-Wollzeile 18-01.jpg — mint-green metal front
  'Lackstätter Geschirr': { frame: 'modern', frameCol: '#8fbfae', letters: 'none', letterCol: '#23403a', display: 'gift', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Rauhensteingasse 4-IMG 3039.JPG — white diamond-shaped sign with black letters
  'Alexander Schuhe': { frame: 'wood', frameCol: '#3a2a20', letterCol: '#e8e2d4', display: 'shoes', bladeBg: '#f1f1ee', bladeFg: '#1a1a1a', bladeText: 'ALEXANDER', awningCol: undefined, maxSpan: 1 },
  // commons: Wien 01 Wollzeile a.jpg — black board with white letters
  Midanis: { label: 'MIDANIS Schuhe', frame: 'modern', frameCol: '#1f1e1e', fasciaCol: '#1c1c1c', letterCol: '#f0f0ee', display: 'shoes', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Haus-Himmelpfortgasse 3-01.jpg — orange board with white letters
  Bernhart: { label: 'BERNHART Fashion', frame: 'modern', frameCol: '#5a5148', fasciaCol: '#e2662a', letterCol: '#fbf3ec', display: 'fashion', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Franziskanerpl 6.jpg — gilt letters on the stone wall over an arched window
  'M.W. Fischer': { frame: 'stone', frameCol: '#cdbd9c', letters: 'wall', letterCol: '#b8923c', arched: true, display: 'jewelry', noBlade: true, awningCol: undefined, maxSpan: 1 },
  // commons: Wien-Innenstadt, das südliche Ende der Rotenturmstraße.JPG — violet-blue lit sign with a pair of glasses
  'Ihre Brille - Augenoptik': { label: 'Ihre Brille', frame: 'modern', frameCol: '#2b3358', fasciaCol: '#2d3b8a', letterCol: '#eef0fa', litSign: true, display: 'optician', bladeBg: '#5a6ae0', bladeFg: '#ffffff', bladeLit: true, bladeText: 'Ihre Brille', bladeW: 1.2, bladeH: 1, awningCol: undefined, maxSpan: 1 },
  // commons: Wien-Innenstadt, das südliche Ende der Rotenturmstraße.JPG — dark blade with white letters
  'Juwelier Arnold': { frame: 'wood', frameCol: '#4a2a1c', letterCol: '#e8d9b8', display: 'watches', noBlade: true, awningCol: undefined, maxSpan: 1 },
  // commons: Wien, die Straße Wollzeile.jpg — dark red fascia and blade, white letters
  Herder: { frame: 'modern', frameCol: '#2a2a2c', fasciaCol: '#6e1f2c', letterCol: '#f2ecec', display: 'books', bladeBg: '#6e1f2c', bladeFg: '#f2ecec', bladeW: 1.3, bladeH: 0.6, awningCol: undefined, maxSpan: 3 },
  // commons: Wien 01 Köllnerhofgasse a.jpg — dark red front, white triangular board
  '4xBO': { label: 'Perlen & Zubehör', frame: 'wood', frameCol: '#5a2f26', letterCol: '#e6dcc8', display: 'jewelry', bladeBg: '#d9d4c4', bladeFg: '#3a3a36', bladeText: 'PERLEN', awningCol: undefined, maxSpan: 1 },
  // commons: Wien 01 Hasbach a.jpg — navy awning beside the bookshop, black blade
  'Kaufmann Jewelery': { label: 'KAUFMANN', frame: 'modern', frameCol: '#23242a', letters: 'none', letterCol: '#eeeeea', display: 'jewelry', awningCol: '#283250', awningText: false, bladeBg: '#1d1d1f', bladeFg: '#eeeeea', maxSpan: 1 },
  // commons: Haus-Wipplingerstraße 3-01.jpg — white sign with dark red letters, red awning
  n3666488098: { label: 'Radatz', frame: 'stone', frameCol: '#a88478', fasciaCol: '#eeeae6', letterCol: '#8a1f2a', display: 'food', awningCol: '#b02a34', awningText: false, noBlade: true, maxSpan: 2 },
  // commons: Wien Domgasse 6.JPG — white panel with black script
  'Galerie Chobot': { label: 'Chobot', frame: 'stone', frameCol: '#cfcbc2', fasciaCol: '#eeece6', letterCol: '#1f1f1f', display: 'art', noBlade: true, awningCol: undefined, maxSpan: 1 },
  // commons: Singerstr.28 463.JPG, Singerstraße 28-IMG 2981.JPG — dark green wood, green-and-white striped awnings, dark green board
  'Restaurant zu den 3 Hacken': { label: 'Zu den 3 Hacken', frame: 'wood', frameCol: '#1b3b2e', fasciaCol: '#1d2622', letterCol: '#ecebe4', display: 'restaurant', awningCol: '#1f5440', awningStripes: true, awningText: false, noBlade: true, maxSpan: 2 },
  // commons: Wien I Freyung 7 2024-08-01 JM 5D413481.jpg — black APOTHEKE letters on the wall, arched stone openings, black boards with gold
  'Apotheke zu unserer lieben Frau bei den Schotten': { label: 'Apotheke', frame: 'stone', frameCol: '#d6cdbd', letters: 'wall', letterCol: '#1d1c1a', display: 'pharmacy', arched: true, bladeBg: '#17181c', bladeFg: '#c9a24c', awningCol: undefined, maxSpan: 3 },
  // commons: Wien I Freyung 7 2024-08-01 JM 5D413481.jpg — green KRÄUTERHAUS letters on the wall, green KOTTAS awnings
  'Kräuterhaus Kottas': { label: 'Kräuterhaus', frame: 'stone', frameCol: '#d6cdbd', letters: 'wall', letterCol: '#1f7a4c', display: 'pharmacy', arched: true, noBlade: true, awningCol: '#1b5b43', maxSpan: 4 },
  // commons: Palais Kinsky Wien 1010.JPG — black frame, white lower-case letters
  n5065127637: { label: 'bständig', frame: 'modern', frameCol: '#1b1b1d', fasciaCol: '#1b1b1d', letterCol: '#f2f2f0', display: 'pharmacy', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // pmx: b61ef953-7cf0-46af-aac9-7dd8be7b7784 — black board with white letters over the door
  'HINZ & KUNZ': { frame: 'modern', frameCol: '#d6d5cf', fasciaCol: '#17171a', letterCol: '#f0f0ee', display: 'restaurant', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Schulhof 8.jpg — purple boards with white letters over the openings
  n567077588: { label: 'Ma Maison', frame: 'stone', frameCol: '#e4d3a4', letters: 'wall', letterCol: '#6d2a7c', display: 'food', bladeBg: '#6d2a7c', bladeFg: '#f4eef6', awningCol: undefined, maxSpan: 3 },
  // commons: Haus-Tuchlauben 23-01.jpg — black awning with white script over a black front
  n6143770216: { label: "Kiehl's", frame: 'modern', frameCol: '#1c1b1c', letters: 'none', letterCol: '#f2f2f0', display: 'beauty', awningCol: '#232324', awningText: true, awningTextCol: '#f2f2f0', noBlade: true, maxSpan: 1 },
  // commons: Fleischmarkt 16.jpg — dark red-black board with gilt letters, white wooden frames
  n3645208574: { label: 'DIGLAS', frame: 'wood', frameCol: '#e6e2d6', fasciaCol: '#2a1416', letterCol: '#d6b25e', display: 'restaurant', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Haus-Schönlaterngasse 3-01.jpg — cream-yellow wall, dark green doors and shutters, no sign board
  n6038896588: { frame: 'stone', frameCol: '#e6d7a0', letters: 'none', letterCol: '#1f3f36', display: 'restaurant', bladeBg: '#1f3f36', bladeFg: '#d6b25e', awningCol: undefined, maxSpan: 3 },
  // commons: Fichtegasse 02.JPG — dark awning, oval white sign with black letters
  n2370729313: { label: 'SALIERI', frame: 'stone', frameCol: '#bdb4a6', letters: 'none', letterCol: '#f0eee8', display: 'restaurant', awningCol: '#33302e', awningText: true, awningTextCol: '#f0eee8', bladeBg: '#f0eee8', bladeFg: '#1a1a1a', bladeText: 'SALIERI', maxSpan: 2 },
  // commons: Liliengasse1.JPG — brown stone piers with pale metal letters
  n956430062: { label: 'BANK A.G. WINTER & CO.', frame: 'stone', frameCol: '#6a5a50', fasciaCol: '#6a5a50', letterCol: '#d9d6d2', noBlade: true, awningCol: undefined, maxSpan: 4 },
  // commons: Metro Kinokulturhaus.JPG — rusticated white arches, glass canopy
  n957695888: { frame: 'stone', frameCol: '#d9d3cd', letters: 'none', letterCol: '#3a3a3a', arched: true, canopyCol: '#c9c9c6', canopyDepth: 1.6, noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Bäckerstraße Wien 2022-08-08 01.jpg — yellow blade with dark letters
  n1949419327: { frame: 'stone', frameCol: '#ded9d0', letterCol: '#3a3426', bladeBg: '#d8bf4a', bladeFg: '#3a3426', bladeText: 'PRUNKSTÜCK', awningCol: undefined, maxSpan: 1 },
  // commons: Wien 01 Riemergasse a.jpg — dark brown awning, white board with dark letters
  n5372840566: { label: 'MAGAZIN', frame: 'stone', frameCol: '#cfcecb', letters: 'none', letterCol: '#2a2826', display: 'restaurant', awningCol: '#4a3c33', awningText: false, bladeBg: '#efefec', bladeFg: '#2a2826', bladeText: 'MAGAZIN', maxSpan: 3 },
  // commons: Wien, Haus Bäckerstraße 22 (Restaurant Pfudl).jpg — dark letters on the white wall
  n471037178: { label: 'Gasthaus Pfudl', frame: 'stone', frameCol: '#d9d7d2', letters: 'wall', letterCol: '#3a3230', display: 'restaurant', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Wien 01 Köllnerhofgasse a.jpg — black oval blade with white script
  n6073050933: { label: 'Cavaliere', frame: 'stone', frameCol: '#a89a80', letterCol: '#e8e2d2', arched: true, display: 'restaurant', bladeBg: '#17181a', bladeFg: '#e6e6e2', bladeText: 'Cavaliere', awningCol: undefined, maxSpan: 1 },
  // commons: Haus-Hoher Markt 5-01.jpg — red fascia with white letters, dark brown frames
  n3666488090: { label: 'HANSATON', frame: 'wood', frameCol: '#3b2a22', fasciaCol: '#c0202c', letterCol: '#f6eeee', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // commons: Bäckerstraße Wien 2022-08-08 01.jpg — dark red blade with a figure and white script
  n4561779473: { frame: 'wood', frameCol: '#8f7a5e', letterCol: '#e8e0d0', display: 'restaurant', bladeBg: '#5a1a22', bladeFg: '#f0e8e0', bladeText: 'weinorgel', awningCol: undefined, maxSpan: 1 },
  // commons: Singerstraße Wien 2022-08-08 01.jpg — white blade with red letters
  n956430123: { frame: 'stone', frameCol: '#cfc6b4', letterCol: '#8a2a26', bladeBg: '#efedea', bladeFg: '#b0282c', bladeText: 'GOTTSCHALK', awningCol: undefined, maxSpan: 1 },
  // commons: Wien 01 Wolfengasse 04 a.jpg — brown-red canopy with gilt letters, row of flags
  n653110915: { label: 'HOTEL AUSTRIA', frame: 'stone', frameCol: '#cdc3ab', letters: 'none', letterCol: '#e8d29a', display: 'hotel', canopyCol: '#7a3a22', canopyTextCol: '#e8d29a', canopyDepth: 1.8, noBlade: true, awningCol: undefined, maxSpan: 1 },
  // commons: Kaffee Alt Wien Frontalansicht.jpg — black metal letters on the grey-beige wall, white window frames
  n419240555: { label: 'KAFFEE ALT WIEN', frame: 'stone', frameCol: '#a39a86', letters: 'wall', letterCol: '#23252a', display: 'restaurant', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // kartaview: 2475378345 — pink Aida script over the corner door, dark band with white KAFFEE-KONDITOREI
  n668640708: { label: 'Aida', frame: 'modern', frameCol: '#2c2422', fasciaCol: '#2c2422', letterCol: '#d98a9a', display: 'cafe', noBlade: true, awningCol: undefined, maxSpan: 3 },
  // kartaview: 2475379593 — cream band, black and red letters, lit sign box above
  'Bettina Fashion': { frame: 'modern', frameCol: '#2a2826', fasciaCol: '#d9ccab', letterCol: '#5a2420', display: 'fashion', noBlade: true, awningCol: undefined, maxSpan: 4 },
  // kartaview: 2475380089 — black wood, cream letters
  'Time Fair': { label: 'Time', frame: 'wood', frameCol: '#1c1816', letterCol: '#ece6d6', display: 'watches', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // kartaview: 2475380313 — black board with silver script, dark red window frames
  'k.u.k. Hofbarbier': { frame: 'wood', frameCol: '#241517', fasciaCol: '#17161a', letterCol: '#c9c6bd', noBlade: true, awningCol: undefined, maxSpan: 2 },
  // kartaview: 2475663865 — white letters on a black band between stone arches
  Kaukas: { frame: 'modern', frameCol: '#b39d74', fasciaCol: '#1a1a1c', letterCol: '#f2f1ec', display: 'antiques', bladeBg: '#17181c', bladeFg: '#f2f1ec', awningCol: undefined, maxSpan: 4 },
  // pmx: f6282a30-0d44-40f9-873a-53cb17cdae1a — black front, gold letters
  n13899202110: { label: 'Dior', frame: 'modern', frameCol: '#191715', fasciaCol: '#191715', letterCol: '#e3bd62', display: 'fashion', noBlade: true, awningCol: undefined, maxSpan: 3 },
  // pmx: 2320a596-8c80-437e-b18a-569beb73f7d6 — dark red band, white BISTRO, yellow sign box
  'Cafe Bistro 59': { label: 'Bistro', frame: 'modern', frameCol: '#5a2a2c', fasciaCol: '#5a2a2c', letterCol: '#efe9df', display: 'cafe', bladeBg: '#e3c51f', bladeFg: '#2a2a2a', awningCol: undefined, maxSpan: 3 },
  // kartaview: 2215835097 — grey wall with white arched windows, black board with white letters
  'Bier & Bierli': { frame: 'modern', frameCol: '#8f9094', fasciaCol: '#1b1c1f', letterCol: '#efeeea', display: 'bar', bladeBg: '#17181c', bladeFg: '#efeeea', awningCol: undefined, maxSpan: 3 },
  // kartaview: 2475665689 — gold letters on a cream band, pink stone below
  'Café Museum': { label: 'Café Museum', frame: 'modern', frameCol: '#c9a595', fasciaCol: '#efe3bf', letterCol: '#9a7a2c', display: 'cafe', bladeBg: '#b3202a', bladeFg: '#f2ead8', awningCol: undefined, maxSpan: 4 },
  // commons: Teinfaltstrasse 3.jpg — light grey board, dark letters
  'Kaufhaus Schiepek': { frame: 'modern', frameCol: '#8d8c8e', fasciaCol: '#a3a1a3', letterCol: '#232326', display: 'jewelry', bladeBg: '#5a2030', bladeFg: '#efeeea', awningCol: undefined, maxSpan: 3 },
  // commons: Teinfaltstrasse 3.jpg — black board ANTIQUITÄTEN, dark brown wood
  'E. Pammer': { label: 'Antiquitäten', frame: 'wood', frameCol: '#3a1f18', fasciaCol: '#161414', letterCol: '#dcd6c6', display: 'antiques', noBlade: true, awningCol: undefined, maxSpan: 2 },
};

/** Chain storefront colours. */
const BRANDS: Record<string, Partial2> = {
  // shops/shop-40, 41: dark frames, white board with tan letters
  Läderach: { frame: 'modern', frameCol: '#3d4248', fasciaCol: '#f4f2ec', letterCol: '#a98a5a', litSign: false, bladeBg: '#f4f2ec', bladeFg: '#a98a5a', awningCol: undefined, display: 'chocolate' },
  // shops/shop-44: white front, black letters
  Intimissimi: { frame: 'modern', frameCol: '#e9e5dc', fasciaCol: '#f2efe8', letterCol: '#1a1a1a', litSign: false, awningCol: undefined },
  // shops/shop-42, 43: black front, white letters
  Guess: { frame: 'modern', frameCol: '#141414', fasciaCol: '#141414', letterCol: '#ffffff', litSign: true, awningCol: undefined },
  "McDonald's": { frame: 'modern', frameCol: '#2a2a2a', fasciaCol: '#2a2a2a', letterCol: '#ffc72c', litSign: true },
  Starbucks: { frame: 'modern', frameCol: '#1e3932', fasciaCol: '#00704a', letterCol: '#ffffff', litSign: true },
  'H&M': { frame: 'modern', frameCol: '#e6e2dc', letterCol: '#e50010', litSign: true },
  Billa: { frame: 'modern', frameCol: '#34373b', fasciaCol: '#ffe500', letterCol: '#e30613', display: 'supermarket' },
  'Billa Corso': { frame: 'modern', frameCol: '#2a2a2a', fasciaCol: '#2a2a2a', letterCol: '#ffffff', display: 'supermarket' },
  Bipa: { frame: 'modern', frameCol: '#34373b', fasciaCol: '#e6007e', letterCol: '#ffffff', display: 'beauty' },
  Nordsee: { frame: 'modern', frameCol: '#00508c', fasciaCol: '#00508c', letterCol: '#ffffff', litSign: true },
  'Five Guys': { frame: 'modern', frameCol: '#c8102e', fasciaCol: '#c8102e', letterCol: '#ffffff', litSign: true },
  Subway: { frame: 'modern', frameCol: '#008c15', fasciaCol: '#008c15', letterCol: '#ffc600', litSign: true },
  Zara: { frame: 'modern', frameCol: '#d8d2c6', letterCol: '#111111' },
  Apple: { frame: 'stone', frameCol: '#d8d2c6', letterCol: '#f4f4f4', display: 'tech', maxSpan: 4 },
};

function base(poi: ShopPoi, street: string, hash: number): Partial2 {
  const lux = LUXURY_STREETS.has(street);
  const wood = WOOD[hash % WOOD.length];
  const awn = AWNINGS[(hash >> 3) % AWNINGS.length];
  const k = poi.kind;
  switch (poi.cat) {
    case 'cafe':
      return {
        frame: 'wood', frameCol: wood, letterCol: GOLD, display: k === 'ice_cream' ? 'sweets' : 'cafe', maxSpan: 3,
        icon: k === 'ice_cream' ? 'icecream' : 'cafe', awningCol: hash % 5 < 3 ? awn : undefined, awningText: true,
      };
    case 'restaurant':
      return {
        frame: 'wood', frameCol: wood, letterCol: GOLD, display: 'restaurant', maxSpan: 3,
        icon: k === 'pub' || k === 'biergarten' ? 'beer' : hash % 3 === 0 ? 'wine' : hash % 3 === 1 ? 'ornament' : 'cutlery',
        awningCol: hash % 2 === 0 ? awn : undefined, awningText: true, litSign: hash % 2 === 1,
      };
    case 'fastfood':
      return { frame: 'modern', frameCol: '#34373b', fasciaCol: '#2a2a2a', letterCol: '#ffffff', display: 'fastfood', maxSpan: 2, litSign: true };
    case 'bar':
      return { frame: 'wood', frameCol: '#1a1818', letterCol: '#ffd9a0', display: 'bar', maxSpan: 2, litSign: true, icon: 'cocktail' };
    case 'sweets':
      return {
        frame: 'wood', frameCol: hash % 2 ? '#efe6d6' : wood, letterCol: hash % 2 ? '#7a5a2a' : GOLD,
        display: k === 'chocolate' ? 'chocolate' : 'sweets', maxSpan: 2, icon: hash % 3 === 0 ? 'cake' : undefined,
      };
    case 'hotel':
      return {
        frame: 'stone', frameCol: '#ddd3c0', letterCol: GOLD, display: 'hotel', door: 'hoteldoor', maxSpan: 3,
        litSign: true,
      };
    case 'pharmacy':
      return {
        frame: 'wood', frameCol: '#2b1d15', letterCol: GOLD, display: 'pharmacy', maxSpan: 2, icon: 'apotheke', iconSize: 0.72,
        bladeBg: '#1a1714', bladeFg: '#f4f1ea', bladeText: 'Apotheke',
      };
    case 'bank':
      return { frame: 'stone', frameCol: '#d6cdbb', letterCol: '#1f3a6a', display: 'bank', maxSpan: 3, icon: 'bank' };
    case 'fashion': {
      const tile: DisplayTile = k === 'shoes' ? 'shoes' : k === 'bag' || k === 'leather' ? 'bags' : lux ? (hash % 2 ? 'luxury' : 'luxury2') : hash % 2 ? 'fashion' : 'fashion2';
      return lux
        ? {
            frame: hash % 3 === 0 ? 'modern' : 'stone', frameCol: hash % 10 < 7 ? '#1d1c1f' : '#d9cfbd', letterCol: hash % 10 < 7 ? (hash % 2 ? '#f4f1ea' : GOLD) : '#2a2826',
            litSign: hash % 10 < 7, display: tile, maxSpan: 3, noBlade: street === 'Kohlmarkt' && hash % 3 !== 0,
            bannerCol: (street === 'Kohlmarkt' || street === 'Graben') && hash % 3 === 0 ? (['#1d1c1f', '#1f2a44', '#5a1a22', '#e8e2d6'] as const)[hash % 4] : undefined,
          }
        : { frame: 'modern', frameCol: hash % 2 ? '#34373b' : '#e2ddd4', letterCol: hash % 2 ? '#ffffff' : '#222222', display: tile, maxSpan: 2 };
    }
    case 'jewelry':
      return lux
        ? { frame: hash % 2 ? 'wood' : 'stone', frameCol: hash % 2 ? '#1c1a19' : '#d9cfbd', letterCol: GOLD, display: k === 'watches' ? 'watches' : 'jewelry', maxSpan: 2, icon: hash % 4 === 0 ? 'ring' : undefined }
        : { frame: 'wood', frameCol: wood, letterCol: GOLD, display: k === 'watches' ? 'watches' : 'jewelry', maxSpan: 1 };
    case 'books':
      return { frame: 'wood', frameCol: wood, letterCol: GOLD, display: k === 'music' || k === 'musical_instrument' ? 'music' : 'books', maxSpan: 2, icon: hash % 3 === 0 ? 'book' : undefined };
    case 'art':
      return { frame: 'wood', frameCol: wood, letterCol: GOLD, display: k === 'antiques' || k === 'carpet' ? 'antiques' : 'art', maxSpan: 1 };
    case 'beauty':
      return { frame: 'modern', frameCol: '#ece8e2', letterCol: '#222222', display: k === 'hairdresser' ? 'hair' : 'beauty', maxSpan: 1, icon: k === 'hairdresser' ? 'scissors' : undefined };
    case 'optician':
      return { frame: 'modern', frameCol: '#2a2a2a', letterCol: '#ffffff', display: 'optician', maxSpan: 1, icon: 'glasses' };
    case 'food':
      return {
        frame: k === 'supermarket' ? 'modern' : 'wood', frameCol: k === 'supermarket' ? '#34373b' : wood, letterCol: GOLD,
        display: k === 'supermarket' ? 'supermarket' : 'food', maxSpan: k === 'supermarket' ? 3 : 1,
        icon: k === 'bakery' ? 'pretzel' : k === 'wine' || k === 'alcohol' ? 'wine' : undefined,
      };
    case 'tobacco':
      return { frame: 'modern', frameCol: '#34373b', letterCol: '#ffffff', display: 'tobacco', maxSpan: 1, icon: 'trafik', iconSize: 0.55 };
    case 'cinema':
      return { frame: 'stone', frameCol: '#d6cdbb', letterCol: '#fff0b8', display: 'cinema', maxSpan: 3, litSign: true, icon: k === 'casino' ? 'casino' : 'cinema' };
    case 'vacant':
      return { frame: 'modern', frameCol: '#5a5a5a', letterCol: '#ffffff', letters: 'none', display: 'vacant', maxSpan: 1, lit: false };
    default:
      return {
        frame: hash % 2 ? 'wood' : 'modern', frameCol: hash % 2 ? wood : '#34373b', letterCol: hash % 2 ? GOLD : '#ffffff',
        display: k === 'florist' ? 'florist' : k === 'electronics' || k === 'mobile_phone' || k === 'computer' ? 'tech' : 'gift', maxSpan: 2,
      };
  }
}

const BLADE_CATS = new Set(['fashion', 'jewelry', 'books', 'art', 'gift', 'beauty', 'optician', 'food', 'sweets', 'cafe', 'restaurant', 'bar', 'fastfood', 'hotel', 'bank']);

/** Street-wide habits seen in the photos (graben/*, kohlmarkt/*). */
function streetRules(poi: ShopPoi, street: string, h: number, facing: number): Partial2 {
  const retail = poi.cat !== 'hotel' && poi.cat !== 'pharmacy' && poi.cat !== 'bank';
  if (street === 'Graben' && retail) {
    const south = facing > 90 || facing < -160;
    return {
      ...(south && h % 20 < 7 ? { awningCol: '#c8c8c8', awningText: false } : {}),
      ...(!south ? { fasciaCol: '#161616', letterCol: '#f4f1ea', arched: h % 2 === 0 } : {}),
      ...(h % 10 < 6 ? { bladeBg: '#161616', bladeFg: '#f4f1ea' } : {}),
    };
  }
  if (street === 'Kohlmarkt' && (poi.cat === 'fashion' || poi.cat === 'jewelry'))
    return { fasciaCol: '#161616', letterCol: '#f4f1ea', litSign: true };
  return {};
}

export function resolveShopStyle(poi: ShopPoi, street: string, hash: number, facing: number, extra?: Partial2): ShopStyle {
  const h = (hash ^ hashName(poi.osm + poi.name)) >>> 0;
  const p: Partial2 = {
    ...base(poi, street, h),
    ...streetRules(poi, street, h, facing),
    ...(BRANDS[poi.brand] ?? BRANDS[poi.name] ?? {}),
    ...(extra ?? {}),
    ...(SHOP_OVERRIDES[poi.osm] ?? SHOP_OVERRIDES[poi.name] ?? {}),
  };
  const wantsBlade = !p.noBlade && (p.bladeBg !== undefined || (BLADE_CATS.has(poi.cat) && h % 10 < 6));
  return {
    label: p.label ?? cleanLabel(poi.brand || poi.name),
    setting: p.setting ?? settingFor(poi, p.label ?? cleanLabel(poi.brand || poi.name)),
    frame: p.frame ?? 'modern',
    frameCol: C(p.frameCol ?? '#34373b'),
    fasciaCol: p.fasciaCol && (p.label ?? (poi.brand || poi.name)) ? C(p.fasciaCol) : undefined,
    letterCol: C(p.letterCol ?? '#ffffff'),
    letters: p.letters ?? 'fascia',
    sillCol: p.sillCol ? C(p.sillCol) : undefined,
    noDoor: p.noDoor,
    litSign: p.litSign,
    display: MEN.has(poi.brand || poi.name) && (p.display ?? '').match(/fashion|luxury/) ? 'men' : p.display ?? 'generic',
    door: p.door,
    maxSpan: p.maxSpan ?? 2,
    lit: p.lit ?? true,
    awning: p.awningCol
      ? { col: C(p.awningCol), stripes: p.awningStripes, text: p.awningText, textCol: p.awningTextCol ? C(p.awningTextCol) : undefined }
      : undefined,
    icon: p.icon,
    iconAtStart: p.iconAtStart,
    iconSize: p.iconSize,
    flags: p.flags,
    crest: p.crest,
    sub: p.sub,
    sash: p.sashCol ? C(p.sashCol) : undefined,
    cases: p.cases,
    annex: p.annexCol ? { col: C(p.annexCol), share: 0.5, sub: p.annexSub } : undefined,
    arched: p.arched,
    canopy: p.canopyCol ? { col: C(p.canopyCol), textCol: C(p.canopyTextCol ?? GOLD), depth: p.canopyDepth ?? 2.4 } : undefined,
    banner: p.bannerCol ? C(p.bannerCol) : undefined,
    blade: wantsBlade
      ? {
          bg: C(p.bladeBg ?? p.fasciaCol ?? '#1c1c1c'),
          fg: C(p.bladeFg ?? (p.fasciaCol ? p.letterCol ?? '#ffffff' : h % 3 === 0 ? GOLD : '#ffffff')),
          lit: p.bladeLit ?? p.litSign,
          text: p.bladeText,
          width: p.bladeW,
          height: p.bladeH,
          y: p.bladeY,
        }
      : undefined,
  };
}

/** Character of the lettering: * marks fronts seen in photographs, the others follow the house's usual name style. */
const TYPE: Record<string, [Face, boolean, number?]> = {
  // * shops/shop-1, 2, 3, 6, 10, 11, 14, 15, 17, 24, 25, 28, 29, 32, 36, 40, 42-47, 57; kohlmarkt/shop-2, 3; kaerntner-strasse/shop-3, 4
  'Julius Meinl': ['roman', false], Manz: ['geometric', true, 0.08], Knize: ['slab', true, 0.03], Lobmeyr: ['roman', true, 0.04], 'J. & L. Lobmeyr': ['roman', true, 0.04],
  'Altmann & Kühne': ['roman', true, 0.02], Pischinger: ['script', false], Tirolerhof: ['script', false], 'Cafe Frauenhuber': ['classic', true, 0.16], 'American Bar': ['slab', false, 0.06],
  'Hofzuckerbäcker L. Heiner': ['humanist', true, 0.1], 'L. Heiner': ['humanist', true, 0.1], 'Konditorei Oberlaa': ['classic', true, 0.26], Demel: ['classic', true, 0.04], Köchert: ['classic', true, 0.06],
  Läderach: ['bold', false], Guess: ['slab', true, 0.08], Intimissimi: ['rounded', false, 0.12], Chanel: ['bold', true, 0.02], Birkenstock: ['bold', true], Swarovski: ['light', true, 0.1],
  'Thomas Sabo': ['script', false], Cartier: ['script', false], 'Giorgio Armani': ['didone', true, 0.06], Gucci: ['didone', true, 0.12], Breitling: ['classic', true, 0.06],
  Salamander: ['bold', true, 0.02], Calzedonia: ['classic', true, 0.02], Rolex: ['slab', true, 0.06], Wagner: ['geometric', true, 0.04], Steffl: ['condensed', true], 'Casino Wien': ['bold', true, 0.06],
  'Gerstner K.u.K. Hofzuckerbäcker': ['roman', true, 0.04], Sacher: ['script', false], 'Café Sacher': ['script', false], Aida: ['script', false], Douglas: ['script', false], 'Café Mozart': ['classic', true, 0.1],
  // house style
  'Tiffany & Co.': ['roman', true, 0.08], Hermès: ['slab', true, 0.08], 'Louis Vuitton': ['geometric', true, 0.08], Prada: ['classic', true, 0.1], Dior: ['didone', true, 0.06], Zara: ['didone', true, 0.02],
  'H&M': ['italic', false], 'Bottega Veneta': ['geometric', true, 0.1], Burberry: ['bold', true, 0.02], Fendi: ['bold', true, 0.04], Balenciaga: ['condensed', true, 0.02], Bvlgari: ['roman', true, 0.16],
  'Saint Laurent': ['bold', true, 0.02], 'Miu Miu': ['slab', true, 0.04], Valentino: ['classic', true, 0.06], MaxMara: ['classic', false], Omega: ['humanist', true, 0.08], Longines: ['classic', true, 0.06],
  Lindt: ['script', false], Lush: ['heavy', true], "McDonald's": ['bold', false], 'Starbucks Coffee': ['bold', true, 0.04], Starbucks: ['bold', true, 0.04], Nordsee: ['bold', true], Billa: ['heavy', true], Bipa: ['heavy', true], dm: ['italic', false],
  Mango: ['light', true, 0.1], COS: ['geometric', true, 0.12], 'Massimo Dutti': ['didone', true, 0.06], Humanic: ['bold', true], Palmers: ['geometric', true, 0.12], Triumph: ['italic', false],
  IWC: ['roman', true, 0.06], Tudor: ['roman', true, 0.06], 'TAG Heuer': ['bold', true, 0.02], Tissot: ['bold', true, 0.04], Rado: ['geometric', true, 0.08], Bucherer: ['classic', true, 0.08], swatch: ['bold', false],
  Pandora: ['geometric', true, 0.12], Falconeri: ['roman', true, 0.1], Wolford: ['light', true, 0.1], Longchamp: ['geometric', true, 0.06], Montblanc: ['geometric', true, 0.04], "L'Occitane": ['roman', true, 0.06],
  Nespresso: ['geometric', true, 0.06], 'Peek & Cloppenburg': ['roman', false], Geox: ['bold', true], Lloyd: ['bold', true, 0.04], "Marc O'Polo": ['classic', true, 0.06], "Tod's": ['humanist', true, 0.06],
  'Jaeger-LeCoultre': ['roman', true, 0.04], 'Nägele & Strubell': ['roman', true, 0.06], 'Bijou Brigitte': ['roman', true, 0.06], Zegna: ['geometric', true, 0.14], Hublot: ['bold', true, 0.02], 'Loro Piana': ['roman', true, 0.06],
  'Stone Island': ['geometric', true, 0.04], Furla: ['light', true, 0.14], 'Michael Kors': ['geometric', true, 0.04], Ferragamo: ['roman', true, 0.08], Etro: ['roman', true, 0.1], 'Jimmy Choo': ['roman', true, 0.06],
  'Christian Louboutin': ['script', false], 'Zara Home': ['didone', true, 0.02], Rituals: ['roman', true, 0.1],
  Apple: ['light', false], 'Hugo Boss': ['grotesk', true, 0.06], 'Foot Locker': ['condensed', false], 'Five Guys': ['condensed', true], 'Burger King': ['heavy', true], Subway: ['heavy', true],
};

const TYPES = new Map(Object.entries(TYPE).map(([name, t]) => [name.toLocaleLowerCase('de-AT'), t]));

/** outfitters for men only */
const MEN = new Set(['Zegna', 'Knize', 'Hugo Boss', 'Kiton', 'Hackett London', 'House of Gentlemen', 'BOGGI Milano', 'Atelier Munro', 'Hemdenmacher Gino Venturini', 'Wäscheflott', 'Seidensticker', 'Philipp Maly', 'L. Engel & Co.']);

const FACES: Partial<Record<string, Face[]>> = {
  jewelry: ['classic', 'didone', 'humanist', 'italic'],
  cafe: ['script', 'classic', 'italic', 'humanist'],
  restaurant: ['classic', 'italic', 'slab', 'humanist'],
  bar: ['condensed', 'geometric', 'slab'],
  fastfood: ['heavy', 'rounded', 'condensed'],
  sweets: ['italic', 'script', 'classic'],
  books: ['classic', 'roman', 'slab'],
  art: ['humanist', 'classic', 'light'],
  pharmacy: ['classic'],
  bank: ['bold'],
  hotel: ['classic', 'didone'],
  optician: ['geometric', 'grotesk'],
  beauty: ['light', 'humanist', 'didone'],
  food: ['slab', 'classic', 'condensed'],
  tobacco: ['bold'],
  cinema: ['geometric'],
};

function settingFor(poi: ShopPoi, label: string): Setting {
  const h = hashName(label);
  const known = [label, poi.brand, poi.name].map((n) => TYPES.get(n.toLocaleLowerCase('de-AT'))).find(Boolean);
  if (known) return { face: known[0], caps: known[1], track: known[2] };
  const list = FACES[poi.cat] ?? ['grotesk', 'geometric', 'light', 'didone', 'bold'];
  let face = list[(h >>> 4) % list.length];
  if (face === 'script' && label === label.toLocaleUpperCase('de-AT')) face = 'classic';
  const caps = face !== 'script' && face !== 'italic' && (poi.cat === 'hotel' || poi.cat === 'pharmacy' || poi.cat === 'cinema' || label.length < 14 || h % 3 > 0);
  return { face, caps, track: caps ? (face === 'heavy' || face === 'condensed' ? 0.02 : 0.07) : 0 };
}

function hashName(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function cleanLabel(name: string): string {
  let t = name.replace(/["„“”«»].*?["„“”«»]/g, '').replace(/\(.*?\)/g, '');
  // The part after a spaced dash is usually the trade or branch address.
  // Commas also occur inside real firm names such as Krah, Krah.
  if (t !== 'Pizza - Kebap') t = t.split(' - ')[0];
  t = t.replace(/, (Restaurant, Bar|Customer Service)$/, '');
  return t.replace(/\s+/g, ' ').trim() || name;
}
