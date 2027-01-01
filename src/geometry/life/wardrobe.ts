import * as THREE from 'three';
import { WEAR, wears, type Look } from './bodyMesh';
import type { BodyKind } from './figures';
import { pick } from './kit';

/** What people wear, after street photographs of Graben, Kärntner Straße and Stephansplatz (reference/streets). */

export type Season = 'spring' | 'summer' | 'autumn' | 'winter';

const cache = new Map<string, number>();
const c = new THREE.Color();
const grey = new THREE.Color();
/** a little greyer than given: the finished picture deepens colours */
export const hex = (s: string): number => {
  if (!cache.has(s)) {
    c.set(s);
    grey.setScalar(c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722);
    cache.set(s, c.lerp(grey, 0.24).getHex());
  }
  return cache.get(s)!;
};

const SKIN = ['#e6c2a5', '#dfb594', '#d8a985', '#e9c9b0', '#d2a17c', '#e2bb9c', '#dcae8c', '#e4c4aa', '#c99a74'];
const DARK_SKIN = ['#c08a63', '#9a6a48', '#6d4a34'];
const HAIR = ['#241d1a', '#33271f', '#49362a', '#5f4631', '#7d5f41', '#a5835a', '#c0a678', '#54402f', '#1a1818', '#6b3f2a', '#3b2c24'];
const DARK_HAIR = ['#1a1818', '#241d1a', '#2b2320'];
const GREY = ['#8d8984', '#b9b5ae', '#cfccc6', '#77736e'];
// Graben, reference/streets/graben/{15,furn-3}.jpg. Light linen and
// off-white shirts among charcoal, denim, navy and stone. Occasional red.
const SUMMER_TOPS = ['#f2efe8', '#e8e0d3', '#27292d', '#475674', '#a1bbd2', '#fbf4e9', '#d8c3a4', '#6d7961', '#cbd7e2', '#515760', '#ce5045', '#e7c5b6', '#769ab6', '#a7ba9c', '#efe7d4', '#252629', '#45515e', '#437abf', '#ecebee', '#898d98'];
// Stephansplatz life-4 and Graben furn-3: pale shirts, faded blue, sand,
// warm rose and darker knitwear. Autumn and winter add wool and outerwear.
const SPRING_TOPS = ['#dfdacf', '#9db6c9', '#465576', '#ebebdf', '#718470', '#4a4b53', '#a95451', '#34405b', '#b9a390', '#d9cdb7', '#6090ad', '#c8b5be', '#37373c', '#a4abba'];
const COOL_TOPS = ['#d8d3c7', '#2b2c30', '#2f3a4f', '#6a6c70', '#8c7f6d', '#5d2f36', '#4d5546', '#b3a48c', '#3d4148', '#9b9ea2', '#7a4a3a'];
const TROUSERS = ['#2b3444', '#1f2024', '#3f5570', '#5a718c', '#2c2d31', '#8d8069', '#4b4a45', '#34465e', '#6b6a66', '#22262e', '#7b8da0'];
const LIGHT_TROUSERS = ['#c4b69c', '#dcd6ca', '#8d8069', '#7c93ab', '#4a5f7a', '#2a2b30', '#5c5e58', '#b0a992', '#33415a'];
const SKIRTS = ['#23242a', '#5e2f33', '#c8bda8', '#6f7f6c', '#39455c', '#a7a196', '#8c5b4a', '#cfc9bd', '#44342e'];
const COATS = ['#23252b', '#1c1d20', '#2b3446', '#4a4d52', '#6b5a45', '#a48a68', '#3c4438', '#59323a', '#7d7a74', '#8c2f36', '#35373c', '#b8a88e', '#4c5a68'];
const JACKETS = ['#2a3040', '#1e1f22', '#3a4250', '#5b6048', '#a39a86', '#7a2f35', '#4d6076', '#33353a', '#8a6b4c', '#54585c', '#b0483f', '#c2b59d', '#a8335a', '#2f5c9a'];
const BAGS = ['#2a2422', '#6b4630', '#8c6a48', '#1b1b1d', '#4a2c2c', '#b59f7c', '#3c4656', '#a03a35'];
const PACKS = ['#293039', '#53735b', '#395e84', '#868381', '#9c4237', '#1d1e20', '#ba8b4a', '#6b938f', '#b6a48a'];
const PAPER = ['#e8e2d4', '#c9a878', '#1f1f22', '#b8433d', '#d9b63f', '#e9e6e0', '#5f8a5a'];
const HATS = ['#22242a', '#c9bea6', '#7a2c31', '#3b485c', '#8a8a86', '#e0dbcf', '#5a5f4c', '#a89a80'];
export const SCARVES = ['#7a2f35', '#6a6c70', '#b7a17c', '#2f3a4f', '#8f9a8c', '#c9c2b4', '#a5583f'];
const SNEAKERS = ['#e4e1da', '#dedbd3', '#2a2a2c', '#8d8c88', '#3a4252', '#c9c4b8'];
const LEATHER = ['#1f1b19', '#3a2a20', '#5c3f2a', '#241f1d', '#6f4d33'];
export const UMBRELLAS = ['#1c1e23', '#23293a', '#5e262c', '#1c1d20', '#38463c', '#4a4c52', '#8a8478', '#22242a', '#7c3a3a'];

const W = WEAR;

// More occasional colours in a large crowd: saffron, berry, petrol, rust,
// seagreen, lilac and the lighter and darker washes of denim.
const EXTRA = ['#ac7331', '#d4ad54', '#844374', '#934638', '#436839', '#1c6570', '#629888', '#305993', '#91729a', '#754a32', '#ca7379', '#bd5485', '#7599bd', '#b7cb8a', '#839e65', '#eee9d7', '#babdcc', '#b49b7a', '#5e3f68'];
export function fabrics(season: Season) {
  return {
    tops: (season === 'summer' ? SUMMER_TOPS : season === 'spring' ? SPRING_TOPS : [...COATS, ...COOL_TOPS]).map(hex),
    extra: EXTRA.map(hex),
    washes: [...LIGHT_TROUSERS, ...TROUSERS, ...SKIRTS, '#1c2026', '#917452', '#c7d5df', '#855450', '#435c42'].map(hex),
    bottoms: (season === 'summer' ? LIGHT_TROUSERS : TROUSERS).map(hex),
  };
}

export type Role = 'street' | 'tourist' | 'elegant' | 'guide' | 'mozart' | 'driver' | 'musician' | 'suit' | 'gown' | 'bride' | 'groom';

/** `R` decides everything, so the same person turns up in the clothes of another season */
export function outfit(R: () => number, kind: BodyKind, role: Role, season: Season): Look {
  const woman = kind === 'woman' || kind === 'lady';
  const child = kind === 'child';
  const old = !child && R() < 0.22;
  const dark = R() < 0.14;
  const cold = season === 'winter' ? 1 : season === 'autumn' ? 0.75 : season === 'spring' ? 0.4 : 0.04;
  const covered = R() < cold;
  const hot = season === 'summer' ? 0.8 : season === 'spring' ? 0.3 : 0;
  const wear: number[] = [];
  const look: Look = {
    top: hex(pick(R, season === 'summer' ? SUMMER_TOPS : season === 'spring' ? SPRING_TOPS : COOL_TOPS)), bottom: hex(pick(R, hot > 0.5 ? LIGHT_TROUSERS : TROUSERS)), skin: hex(pick(R, dark ? DARK_SKIN : SKIN)), hair: hex(pick(R, old ? GREY : dark ? DARK_HAIR : HAIR)),
    accent: hex(pick(R, BAGS)), shoes: hex(pick(R, R() < 0.55 ? SNEAKERS : LEATHER)), coat: hex(pick(R, JACKETS)), mask: 0,
    girth: child ? 0.22 : 0.16 + R() * 0.2 + (R() < 0.3 ? R() * 0.35 : 0) + (old ? 0.08 : 0), wide: woman ? R() * 0.55 * (R() < 0.25 ? 1.8 : 0.7) : 0.25 + R() * 0.45,
  };
  const hair = R(), below = R(), sleeves = R(), bag = R(), head = R(), long = R(), scarf = R();
  if (woman) wear.push(hair < (old ? 0.1 : 0.48) ? W.LONG_HAIR : hair < 0.68 ? W.BUN : W.BOB);
  else if (child) wear.push(hair < 0.5 ? W.SHORT_HAIR : hair < 0.8 ? W.LONG_HAIR : W.BOB);
  else {
    if (hair < 0.86 || !old) wear.push(W.SHORT_HAIR);
    if (R() < 0.26) wear.push(W.BEARD);
  }
  if (covered) {
    wear.push(W.JACKET);
    if (!child && (season === 'winter' || season === 'autumn') && long < (season === 'winter' ? 0.6 : 0.3)) {
      wear.push(W.COAT);
      look.coat = hex(pick(R, COATS));
    }
    // done up to the collar
    if (season === 'winter' && R() < 0.6) look.top = look.coat;
  } else {
    if (sleeves < hot) wear.push(woman && sleeves < hot * 0.45 ? W.BARE_ARMS : W.BARE_FOREARMS);
  }
  if (woman && below < (season === 'summer' ? 0.42 : 0.16) && !(season === 'winter' && !wear.includes(W.COAT))) {
    // a long coat hides it
    if (!wear.includes(W.COAT)) wear.push(W.SKIRT);
    wear.push(hot > 0.2 ? W.BARE_SHINS : W.TIGHTS);
    look.bottom = hex(pick(R, SKIRTS));
    // a dress is one colour
    if (R() < 0.45) look.top = look.bottom;
    if (hot <= 0.2) look.shoes = hex('#232226');
  } else if (below < hot * 0.62) wear.push(W.BARE_SHINS);
  if (season === 'winter' ? head < 0.42 : head < 0.13) {
    const hat = season === 'winter' ? W.BEANIE : woman && head < 0.05 ? W.SUNHAT : season === 'summer' && !woman && head < 0.03 ? W.SUNHAT : W.CAP;
    if (!(woman && hat === W.CAP && head > 0.09)) wear.push(hat);
    look.accent = hex(pick(R, HATS));
  }
  if (season === 'winter' && scarf < 0.4) {
    wear.push(W.SCARF);
    if (!wear.includes(W.BEANIE)) look.accent = hex(pick(R, SCARVES));
  }
  const pack = child ? .21 : role === 'tourist' ? .21 : .065;
  if (role === 'street' || role === 'tourist') {
    if (bag < pack) {
      wear.push(W.BACKPACK);
      if (head > 0.42) look.accent = hex(pick(R, PACKS));
    } else if (!child && bag < pack + (woman ? .175 : .035)) wear.push(W.CROSSBODY);
    else if (!child && bag > .922) {
      wear.push(W.CARRIER);
      if (head > 0.42) look.accent = hex(pick(R, PAPER));
    }
  }
  const only = (...w: number[]) => wear.splice(0, wear.length, ...w);
  if (role === 'elegant' || role === 'suit' || role === 'groom') {
    only(...(hair < 0.9 ? [W.SHORT_HAIR] : []), W.JACKET, W.SHIRTFRONT);
    look.top = hex('#ece9e2');
    look.coat = look.bottom = hex(pick(R, ['#1b1c20', '#20263a', '#2b2c31', '#17181b']));
    look.accent = hex(pick(R, ['#17181b', '#17181b', '#5e262c', '#3a4560']));
    look.shoes = hex('#161515');
    look.wide = 0.3;
  }
  if (role === 'gown' || role === 'bride') {
    only(hair < 0.6 ? W.BUN : hair < 0.8 ? W.LONG_HAIR : W.BOB, W.BARE_ARMS, role === 'bride' ? W.VEIL : W.GOWN);
    look.bottom = look.top = hex(role === 'bride' ? '#ece9e2' : pick(R, ['#5c1f33', '#22395a', '#1f4a42', '#43264c', '#8a7342', '#1c1c22', '#7a3a4c', '#6d7f98', '#9c8f86']));
    if (role === 'bride') look.accent = hex('#c98f98');
  }
  if (role === 'guide') {
    only(...wear.filter((w) => ![W.CARRIER, W.BACKPACK, W.CROSSBODY, W.PHONE].includes(w as never)), W.FLAG);
    look.accent = hex(pick(R, ['#b8332c', '#d9a62e', '#2f6d9c', '#c96a2a', '#3f7d4a']));
  }
  if (role === 'mozart') {
    only(W.MOZART, W.JACKET, W.COAT);
    look.coat = hex(pick(R, ['#8f3226', '#8f3226', '#7a2430', '#2f3a62', '#9a4a2c']));
    look.top = hex('#b39a68');
    look.bottom = hex('#1f1d20');
    look.shoes = hex('#1b1919');
    look.wide = 0.35;
  }
  if (role === 'driver') {
    only(W.SHORT_HAIR, W.BOWLER, ...(season === 'summer' ? [W.JACKET] : [W.JACKET, W.COAT]), ...(R() < 0.4 ? [W.BEARD] : []));
    look.coat = hex(pick(R, ['#1f2023', '#2b2a2d', '#33353a', '#3b332c']));
    look.top = hex(pick(R, ['#d8d3c7', '#3a3b40', '#5b2a2e']));
    look.bottom = hex('#232327');
    look.shoes = hex('#1c1917');
  }
  if (role === 'musician') {
    only(W.SHORT_HAIR, W.CAP, W.ACCORDION, ...(season === 'summer' ? [] : [W.JACKET]));
    look.accent = hex('#4a4338');
  }
  look.mask = wears(...wear);
  if (wear.includes(W.SCARF)) look.scarf = R() < 0.35 ? look.accent : hex(pick(R, SCARVES));
  return look;
}
