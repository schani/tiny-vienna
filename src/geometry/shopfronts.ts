import { menuFor } from './menu';
import interiors from './interiors.json';
import * as THREE from 'three';
import { note } from '../render/recipes';
import { Corners, Extra } from './growing';
import type { BuildingArchetype } from '../palette';
import { roomMaterial, roomOf, type DisplayTile, type Unit } from './shopRooms';
import { createLetterAtlas, letterMaterial, measure, trimEnd, type Setting } from './shopLetters';
import { createIconAtlas, createTrimAtlas, OPEN_ICONS, type Icon, type Trim, type UvRect } from './shopTextures';
import { LUXURY_STREETS, resolveShopStyle, type Partial2, type ShopStyle } from './shopStyles';
import { mark } from '../render/shading';

export interface ShopPoi {
  b: string;
  e: number;
  t: number;
  cat: string;
  kind: string;
  name: string;
  brand: string;
  street: string;
  hn: string;
  osm: string;
}

export interface ShopData {
  facades: Record<string, Array<[number, string, string]>>;
  entrances: Array<{ b: string; e: number; t: number; kind: string }>;
  numbers?: Array<{ b: string; e: number; t: number; hn: string; street: string }>;
  pois: ShopPoi[];
}

export interface StreetEdgeJob {
  bIdx: number;
  ax: number;
  az: number;
  bx: number;
  bz: number;
  street: string;
  roadKind: string;
  archetype: BuildingArchetype;
  gfTop: number;
  hash: number;
  pois: Array<{ poi: ShopPoi; s: number }>;
  portalS: number | null;
  houseNumber: string;
  /** An unnamed business can still identify the house on its menu. */
  houseName?: string;
  wallCol: THREE.Color;
  arched: boolean;
  /** Hero ground floors: only the businesses are added; 'signs' keeps the hero's own openings and adds lettering, awnings and signs. */
  overlay?: 'full' | 'signs';
  shopTop?: number;
  signY?: number;
  signH?: number;
  /** 'signs' mode: shop-window displays drawn into the hero's openings between these heights */
  glassY?: [number, number];
  bayW?: number;
  /** style shared by every business on this edge, below per-business overrides */
  style?: Partial2;
  /** stretches (metres from A) where the hero's own portal or columns stand */
  blocked?: Array<[number, number]>;
  /** the only stretches (metres from A) where a name over a shop is not crossed by the house's own columns or figures */
  names?: Array<[number, number]>;
  /** glazed mezzanine strip over the shop zone, closed by a fascia or coping */
  mezzanine?: Mezzanine;
  /** 1930s commercial base: continuous glazing under a black fascia band reaching up to the mezzanine */
  ribbon?: boolean;
  /** banded ashlar over the whole ground floor, with arched windows in the bays without a business */
  rustic?: boolean;
  /** flat fabric blinds hung in front of the wall; s in metres from the middle of the edge, seen from the street */
  blinds?: Array<{ s0: number; s1: number; y0: number; y1: number; o: number; col: string; text?: string; textCol?: string }>;
}

export interface Mezzanine {
  y0: number;
  y1: number;
  /** top of the fascia or coping above the glass */
  top: number;
  topCol: string;
  topDepth: number;
  /** distance of the glass from the wall plane */
  o: number;
  frameCol: string;
  /** black pilasters with gilt rosettes between the windows */
  pilasters?: boolean;
  railing?: boolean;
  /** gilt letters on the fascia */
  text?: string;
}

/** Hochhaus Herrengasse 6–8 (heroes/hochhaus-herrengasse/shop-2.jpg): glazing, black glass band, mezzanine strip, copper edge. */
export const RIBBON_BASE: Partial<StreetEdgeJob> = {
  overlay: 'signs',
  ribbon: true,
  gfTop: 6.75,
  signY: 4.04,
  signH: 0.9,
  glassY: [0.12, 3.3],
  style: { fasciaCol: '#161616', letterCol: '#f4f4f4', awningCol: undefined, noBlade: true, icon: undefined, litSign: true },
  mezzanine: { y0: 4.67, y1: 6.23, top: 6.78, topCol: '#688c7b', topDepth: 0.3, o: 0.02, frameCol: '#1e2226' },
};

const RETAIL_STREETS = new Set([
  'Graben', 'Kohlmarkt', 'Kärntner Straße', 'Tuchlauben', 'Stephansplatz', 'Rotenturmstraße', 'Spiegelgasse',
  'Seilergasse', 'Neuer Markt', 'Bognergasse', 'Naglergasse', 'Dorotheergasse', 'Plankengasse', 'Goldschmiedgasse',
  'Singerstraße', 'Weihburggasse', 'Himmelpfortgasse', 'Führichgasse', 'Kärntner Durchgang', 'Petersplatz',
  'Jungferngasse', 'Trattnerhof', 'Bräunerstraße', 'Stock-im-Eisen-Platz', 'Annagasse', 'Johannesgasse', 'Opernring',
  'Wallnerstraße', 'Michaelerplatz', 'Habsburgergasse', 'Krugerstraße', 'Kupferschmiedgasse',
  'Marco-d’Aviano-Gasse', 'Philharmonikerstraße', 'Tegetthoffstraße', 'Mahlerstraße', 'Kärntner Ring',
]);
/** plaster of createPlinthTextures */
const PLASTER_TONE = new THREE.Color('#f4efe6');

const AXIS = 3.2;

/** Shop-axis grid of a street edge, shared by the plinth texture mapping and the storefront layout. */
export function axisLayout(L: number, axis = AXIS): { margin: number; n: number; w: number } | null {
  const margin = Math.min(0.8, Math.max(0.35, L * 0.06));
  const usable = L - margin * 2;
  if (usable < 1.6) return null;
  const n = Math.max(1, Math.round(usable / axis));
  return { margin, n, w: usable / n };
}

type Vec3 = [number, number, number];

/** Building index + 1 written into every vertex as `aBld`. */
let curBld = 0;
/** Where the shop unit being built meets the pavement, written as `aFoot`; null: every vertex by itself. */
let curFoot: [number, number] | null = null;

class Batch {
  readonly corners = new Corners();
  private readonly foot = new Extra();
  private flex?: Extra;
  hinge?: [number, number];

  // Set before the first face of a suspended batch, including its rigid parts.
  hang(pivot: number, lean: number) {
    this.flex ??= new Extra();
    this.hinge = [pivot, lean];
  }

  private offset(y: number) {
    const [pivot, lean] = this.hinge!;
    const distance = lean * Math.max(0, pivot - y);
    this.flex!.two(distance, distance * Math.sin(pivot * 3.4));
  }

  /** window panes: what lies behind them, see roomOf */
  private readonly room = new Extra();
  private readonly shop = new Extra();
  pane: ReturnType<typeof roomOf> | null = null;

  quad(p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, r: UvRect, c: THREE.Color, out?: Vec3) {
    // p0 bottom-left, p1 bottom-right, p2 top-right, p3 top-left as seen from the front
    const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
    const vx = p3[0] - p0[0], vy = p3[1] - p0[1], vz = p3[2] - p0[2];
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    let a = p0, b = p1, cc = p2, d = p3;
    let ua: [number, number] = [r.u0, r.v0], ub: [number, number] = [r.u1, r.v0];
    let uc: [number, number] = [r.u1, r.v1], ud: [number, number] = [r.u0, r.v1];
    if (out && nx * out[0] + ny * out[1] + nz * out[2] < 0) {
      a = p1; b = p0; cc = p3; d = p2;
      [ua, ub, uc, ud] = [ub, ua, ud, uc];
      nx = -nx; ny = -ny; nz = -nz;
    }
    for (const [p, t] of [[a, ua], [b, ub], [cc, uc], [a, ua], [cc, uc], [d, ud]] as Array<[Vec3, [number, number]]>) {
      this.corners.add(p[0], p[1], p[2], nx, ny, nz, t[0], t[1], c.r, c.g, c.b, curBld);
      this.foot.two(curFoot?.[0] ?? p[0], curFoot?.[1] ?? p[2]);
      if (this.flex) this.offset(p[1]);
      if (this.pane) {
        this.room.four(...this.pane.room);
        this.shop.four(...this.pane.shop);
      }
    }
  }

  tri(p: [Vec3, Vec3, Vec3], uv: Array<[number, number]>, c: THREE.Color, n: Vec3) {
    p.forEach((q, i) => {
      this.corners.add(q[0], q[1], q[2], n[0], n[1], n[2], uv[i][0], uv[i][1], c.r, c.g, c.b, curBld);
      this.foot.two(curFoot?.[0] ?? q[0], curFoot?.[1] ?? q[2]);
      if (this.flex) this.offset(q[1]);
      if (this.pane) {
        this.room.four(...this.pane.room);
        this.shop.four(...this.pane.shop);
      }
    });
  }

  geometry(): THREE.BufferGeometry {
    const g = this.corners.geometry();
    g.setAttribute('aFoot', this.foot.take(2));
    if (this.flex) g.setAttribute('aFlex', this.flex.take(2));
    if (this.room.length) {
      g.setAttribute('aRoom', this.room.take(4));
      g.setAttribute('aShop', this.shop.take(4));
    }
    g.computeBoundingSphere();
    return g;
  }
}

/**
 * Local facade frame: s runs left-to-right as seen from the street (from ring point B back to A),
 * y up, o outward from the wall plane.
 */
class Frame {
  ax: number;
  az: number;
  dx: number;
  dz: number;
  nx: number;
  nz: number;
  len: number;
  constructor(ax: number, az: number, bx: number, bz: number) {
    this.len = Math.hypot(bx - ax, bz - az);
    this.ax = bx;
    this.az = bz;
    this.dx = (ax - bx) / this.len;
    this.dz = (az - bz) / this.len;
    this.nx = -this.dz;
    this.nz = this.dx;
  }
  static from(x: number, z: number, dx: number, dz: number): Frame {
    return new Frame(x + dx, z + dz, x, z);
  }
  p(s: number, y: number, o: number): Vec3 {
    return [this.ax + this.dx * s + this.nx * o, y, this.az + this.dz * s + this.nz * o];
  }
  get out(): Vec3 {
    return [this.nx, 0, this.nz];
  }
  get along(): Vec3 {
    return [this.dx, 0, this.dz];
  }
}

const WHITE = new THREE.Color('#ffffff');

const luma = (c: THREE.Color) => Math.sqrt(0.3 * c.r + 0.59 * c.g + 0.11 * c.b);
const legible = (a: THREE.Color, b: THREE.Color) => Math.abs(luma(a) - luma(b)) > 0.27;
/** Lettering colour on a background: a shade darker on pale walls, white on dark ones where the two would merge. */
const lettering = (c: THREE.Color, bg: THREE.Color) => (legible(c, bg) ? c : luma(bg) > 0.55 ? c.clone().multiplyScalar(0.3) : WHITE);

function face(b: Batch, F: Frame, s0: number, s1: number, y0: number, y1: number, o: number, r: UvRect, c: THREE.Color) {
  b.quad(F.p(s0, y0, o), F.p(s1, y0, o), F.p(s1, y1, o), F.p(s0, y1, o), r, c, F.out);
}

/** Box standing on the facade: front, top and both ends (no back, no underside). */
function box(b: Batch, F: Frame, s0: number, s1: number, y0: number, y1: number, o0: number, o1: number, r: UvRect, c: THREE.Color) {
  face(b, F, s0, s1, y0, y1, o1, r, c);
  const top = c.clone().multiplyScalar(1.12);
  const side = c.clone().multiplyScalar(0.86);
  b.quad(F.p(s0, y1, o1), F.p(s1, y1, o1), F.p(s1, y1, o0), F.p(s0, y1, o0), r, top, [0, 1, 0]);
  const L: Vec3 = [-F.dx, 0, -F.dz];
  const R: Vec3 = [F.dx, 0, F.dz];
  b.quad(F.p(s0, y0, o0), F.p(s0, y0, o1), F.p(s0, y1, o1), F.p(s0, y1, o0), r, side, L);
  b.quad(F.p(s1, y0, o1), F.p(s1, y0, o0), F.p(s1, y1, o0), F.p(s1, y1, o1), r, side, R);
  // whoever stands under it sees its underside, and its back where it stands off the wall
  if (y0 > 0.25 && o1 - o0 > 0.015) b.quad(F.p(s0, y0, o0), F.p(s1, y0, o0), F.p(s1, y0, o1), F.p(s0, y0, o1), r, c.clone().multiplyScalar(0.8), [0, -1, 0]);
  if (o0 > 0.12) b.quad(F.p(s1, y0, o0), F.p(s0, y0, o0), F.p(s0, y1, o0), F.p(s1, y1, o0), r, side, [-F.nx, 0, -F.nz]);
}

/** Stretch of a ring standing on the facade, its middle at s, y: front and, unless flat, the rims seen from above. */
function ring(b: Batch, F: Frame, s: number, y: number, r0: number, r1: number, o0: number, o1: number, from: number, to: number, n: number, r: UvRect, c: THREE.Color, flat = false, curl = 0) {
  const rim = c.clone().multiplyScalar(0.84);
  for (let k = 0; k < n; k++) {
    // from the left end over the top
    const [a, z] = [from + ((to - from) * k) / n, from + ((to - from) * (k + 1)) / n];
    const at = (t: number, q: number, o: number) => {
      // The first half turn spans the gap. Wind the remaining strip inward.
      if (curl) q -= curl * Math.max(0, (t - from - Math.PI) / (to - from - Math.PI));
      return F.p(s - Math.cos(t) * q, y + Math.sin(t) * q, o);
    };
    const mid = (a + z) / 2;
    const out: Vec3 = [-Math.cos(mid) * F.dx, Math.sin(mid), -Math.cos(mid) * F.dz];
    b.quad(at(a, r0, o1), at(z, r0, o1), at(z, r1, o1), at(a, r1, o1), r, c, F.out);
    if (flat) continue;
    b.quad(at(a, r1, o0), at(a, r1, o1), at(z, r1, o1), at(z, r1, o0), r, rim, out);
    if (curl && k === n - 1) b.quad(at(z, r0, o0), at(z, r1, o0), at(z, r1, o1), at(z, r0, o1), r, rim, [Math.sin(z) * F.dx, Math.cos(z), Math.sin(z) * F.dz]);
    if (curl || out[1] < 0.75) b.quad(at(a, r0, o0), at(a, r0, o1), at(z, r0, o1), at(z, r0, o0), r, rim, [-out[0], -out[1], -out[2]]);
  }
}

/** Iron bar bent in the plane across the facade, through points (o, y). */
function bar(b: Batch, F: Frame, s: number, pts: Array<[number, number]>, w: number, r: UvRect, c: THREE.Color) {
  const h = w / 2;
  const L: Vec3 = [-F.dx, 0, -F.dz];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[o0, y0], [o1, y1]] = [pts[i], pts[i + 1]];
    const l = Math.hypot(o1 - o0, y1 - y0) || 1;
    const [no, ny] = [(-(y1 - y0) / l) * h, ((o1 - o0) / l) * h];
    for (const k of [-1, 1]) b.quad(F.p(s + k * h, y0 - ny, o0 - no), F.p(s + k * h, y1 - ny, o1 - no), F.p(s + k * h, y1 + ny, o1 + no), F.p(s + k * h, y0 + ny, o0 + no), r, c, k < 0 ? L : F.along);
    if (w > 0.03) for (const k of [-1, 1]) b.quad(F.p(s - h, y0 + ny * k, o0 + no * k), F.p(s + h, y0 + ny * k, o0 + no * k), F.p(s + h, y1 + ny * k, o1 + no * k), F.p(s - h, y1 + ny * k, o1 + no * k), r, c, [F.nx * no * k, ny * k, F.nz * no * k]);
  }
}

/** places that hang out a menu */
const MENU = new Set<DisplayTile>(['restaurant', 'cafe', 'bar', 'lace']);

interface Bay {
  owner: number; // -1 free, -2 portal, >=0 poi index
}

export interface ShopfrontStats {
  placed: Record<string, number>;
  dropped: number;
  generic: number;
  portals: number;
}

/** A lit sign shines in the colours of its corners. */
export function ownGlow(mat: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= vColor;');
  };
  note(mat, 'ownGlow');
  mat.customProgramCacheKey = () => 'own-glow';
  return mat;
}

export function flapping(mat: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  mark(mat, 'G_FLEX');
  note(mat, 'flap');
  return mat;
}

export function buildShopfronts(
  jobs: StreetEdgeJob[],
  extraEmissives: THREE.MeshStandardMaterial[],
  name = 'shopfronts'
): { group: THREE.Group; stats: ShopfrontStats } {
  const trim = createTrimAtlas();
  const icons = createIconAtlas();

  const styles = new Map<ShopPoi, ShopStyle>();
  for (const j of jobs) {
    // facade azimuth in the same convention as the camera's (0 = facing +z)
    const facing = (Math.atan2(j.bz - j.az, -(j.bx - j.ax)) * 180) / Math.PI;
    for (const { poi } of j.pois) styles.set(poi, resolveShopStyle(poi, j.street, j.hash, facing, j.style));
  }
  const pendingText: Array<{ target: Batch; hinge?: [number, number]; F: Frame; text: string; setting: Setting; s: number; y: number; o: number; size: number; col: THREE.Color; bld: number; foot: typeof curFoot }> = [];

  const trimB = new Batch();
  const grilles = new Batch();
  const glassB = new Batch();
  const letterB = new Batch();
  const litLetterB = new Batch();
  const lightboxB = new Batch();
  const signB = new Batch();
  const awnB = new Batch();
  const awnLetterB = new Batch();
  const glowB = new Batch();

  const stats: ShopfrontStats = { placed: {}, dropped: 0, generic: 0, portals: 0 };
  const stone = new THREE.Color('#e6ddcb');
  const darkStone = new THREE.Color('#bdb3a2');
  const iron = new THREE.Color('#2a2826');
  const brass = new THREE.Color('#d6b04d');
  const bronze = new THREE.Color('#5c4228');
  const R = trim.rect;

  /** Sets a sign inside maxW x maxH, in two lines where one would become too small; `cap`: height of the capitals. */
  const writeText = (target: Batch, F: Frame, name: string, given: Setting, s: number, y: number, o: number, maxW: number, maxH: number, col: THREE.Color, cap = 0.6) => {
    let setting = given;
    const cased = setting.caps ? name.toLocaleUpperCase('de-AT') : name;
    const fit = (lines: string[]) => {
      const m = lines.map((t) => measure(t, setting));
      const pitch = 1.5 * m[0].cap;
      const tall = pitch * (lines.length - 1) + m[0].up + (setting.caps ? 0 : m[lines.length - 1].down * 0.6);
      return { lines, pitch, cap: m[0].cap, size: Math.min(cap / m[0].cap, maxH / tall, maxW / Math.max(...m.map((q) => q.left + q.right))) };
    };
    const best = (words: string[]) => {
      let f = fit([words.join(' ')]);
      for (let k = 1; k < words.length; k++) {
        const two = fit([words.slice(0, k).join(' '), words.slice(k).join(' ')]);
        if (two.size > f.size * (f.lines.length > 1 ? 1.001 : 1.3)) f = two;
      }
      return f;
    };
    let words = trimEnd(cased.split(' ').filter(Boolean));
    if (!words.length) return;
    if (setting.track && fit([words.join(' ')]).size * measure('H', setting).cap < 0.14) setting = { ...setting, track: 0 };
    let f = best(words);
    while (words.length > 1 && f.size * f.cap < Math.min(0.09, maxH * 0.3)) {
      words = trimEnd(words.slice(0, -1));
      f = best(words);
    }
    f.lines.forEach((text, i) => {
      const m = measure(text, setting);
      const base = y - (f.cap * f.size) / 2 + ((f.lines.length - 1) / 2 - i) * f.pitch * f.size;
      pendingText.push({ target, hinge: target === awnLetterB ? awnB.hinge : undefined, F, text, setting, s: s - ((m.right - m.left) * f.size) / 2, y: base, o, size: f.size, col, bld: curBld, foot: curFoot });
    });
  };
  const PLAIN: Setting = { face: 'grotesk' };

  // Small print has fixed lines. Keep each price against the right edge,
  // including the currency sign. A shop name may wrap or be abbreviated.
  const cardInk = new THREE.Color('#3a2a20'),
    cardPaper = new THREE.Color('#fbf7ea');
  const cardLine = (
    F: Frame,
    text: string,
    setting: Setting,
    left: number,
    right: number,
    base: number,
    o: number,
    em: number,
    align: 'left' | 'center' | 'right',
    col = cardInk,
  ) => {
    const m = measure(text, setting);
    const size = Math.min(em, (right - left) / (m.left + m.right));
    const start = left + m.left * size,
      end = right - m.right * size;
    const s = align === 'left' ? start : align === 'right' ? end : (start + end) / 2;
    pendingText.push({ target: letterB, F, text, setting, s, y: base, o, size, col, bld: curBld, foot: curFoot });
  };
  // Shared white swatch in the unoccupied part of the trim sheet. The
  // timber shader reflects the street here, without a transparent pass.
  const glazed = R('glazed');
  function menu(F: Frame, l: number, r: number, o: number, cafe: boolean, name: string) {
    const mid = (l + r) / 2, y = 1.45, bottom = y - 0.166, top = y + 0.166;
    const [x, , z] = F.p(mid, y, o);
    const columns = menuFor(x, z, cafe);
    const metal = R('plain'), edge = 0.011, lip = o + 0.037, ink = lip - 0.004;
    box(trimB, F, l, r, bottom, top, o, o + 0.009, metal, bronze);
    for (const a of [l, r - edge]) box(trimB, F, a, a + edge, bottom, top, o + 0.009, lip, metal, bronze);
    for (const a of [bottom, top - edge]) box(trimB, F, l + edge, r - edge, a, a + edge, o + 0.009, lip, metal, bronze);
    face(trimB, F, l + edge, r - edge, bottom + edge, top - edge, ink - 0.001, glazed, cardPaper);
    // Projecting gunmetal cylinder with a narrow rolled collar and inset keyway.
    const lockY = bottom + edge / 2;
    const barrel = new THREE.Color('#4b4945'), collar = new THREE.Color('#696863');
    ring(trimB, F, mid, lockY, 0.006, 0.008, lip - 0.002, lip + 0.003, 0, Math.PI * 2, 16, metal, collar);
    ring(trimB, F, mid, lockY, 0.0005, 0.006, lip, lip + 0.009, 0, Math.PI * 2, 16, metal, barrel);
    face(trimB, F, mid - 0.0009, mid + 0.0009, lockY - 0.0035, lockY + 0.0035, lip + 0.0095, metal, new THREE.Color('#181715'));
    const a = l + 0.016, b = r - 0.016;
    const heading = cafe ? 'Kaffee & Mehlspeisen' : 'Wiener Küche';
    cardLine(F, name || heading, { face: 'italic' }, a, b, 1.566, ink, 0.019, 'center');
    cardLine(F, name ? heading : 'Speisekarte', PLAIN, a, b, 1.547, ink, 0.009, 'center');
    for (const h of [1.535, 1.338]) face(trimB, F, a, b, h, h + 0.0012, ink, metal, bronze);
    for (const [column, dishes] of columns.entries()) {
      const left = column ? mid + 0.004 : a, right = column ? b : mid - 0.004;
      for (const [i, [dish, english, codes, price]] of dishes.entries()) {
        const base = 1.516 - i * 0.032;
        cardLine(F, dish, { face: 'roman' }, left, right - 0.026, base, ink, 0.009, 'left');
        cardLine(F, price + ' €', PLAIN, right - 0.024, right, base, ink, 0.007, 'right');
        cardLine(F, english + ' · ' + codes, PLAIN, left, right, base - 0.01, ink, 0.0066, 'left');
      }
    }
    cardLine(F, 'Beispielkarte · Allergene bitte im Haus erfragen', PLAIN, a, b, 1.317, ink, 0.006, 'center');
  }
  /** the shop being built: all its panes look into the same room */
  let unit: Unit = { from: 0, width: 4, seed: 0 };
  let model = 0;
  const enter = (F: Frame, s0: number, s1: number) => {
    const [x, , z] = F.p(s0, 0, 0);
    unit = { from: s0, model, width: s1 - s0, seed: ((Math.imul(Math.round(x * 53) ^ Math.imul(Math.round(z * 97), 31), 0x9e3779b1) >>> 9) % 9973) / 9973 };
  };
  /** a glazed opening with a lit room behind; the colour is that of its frame; `floor`: how high the room lies above the street */
  const pane = (F: Frame, s0: number, s1: number, y0: number, y1: number, o: number, kind: DisplayTile, frame: THREE.Color, door = false, run: [number, number] = [s0, s1], floor = 0) => {
    if (kind === 'vacant') {
      face(trimB, F, s0, s1, y0, y1, o, R('vacant'), WHITE);
      const mid = (s0 + s1) / 2,
        y = (y0 + y1) / 2;
      const hw = Math.min(0.21, (s1 - s0) * 0.4, (y1 - y0) * 0.5);
      if (hw < 0.08) return;
      const a = mid - 0.92 * hw,
        b = mid + 0.92 * hw;
      // Notice taped to the inside of the glass, as in the ORF Wollzeile photographs.
      face(trimB, F, mid - hw, mid + hw, y - 0.7 * hw, y + 0.7 * hw, o + 0.002, glazed, cardPaper);
      for (const side of [-1, 1]) {
        const s = mid + side * hw * 0.75;
        face(trimB, F, s - hw * 0.13, s + hw * 0.13, y + hw * 0.64, y + hw * 0.76, o + 0.003, glazed, new THREE.Color('#dbd0af'));
      }
      cardLine(F, 'Zu vermieten', { face: 'bold' }, a, b, y + 0.18 * hw, o + 0.003, 0.28 * hw, 'center', new THREE.Color('#b3262c'));
      cardLine(F, 'Geschäftslokal', PLAIN, a, b, y - 0.13 * hw, o + 0.003, 0.18 * hw, 'center');
      cardLine(F, 'Besichtigung nach Vereinbarung', PLAIN, a, b, y - 0.36 * hw, o + 0.003, 0.095 * hw, 'center');
      cardLine(F, 'Auskunft im Haus', { face: 'bold' }, a, b, y - 0.52 * hw, o + 0.003, 0.105 * hw, 'center');
      return;
    }
    glassB.pane = roomOf(kind, s1 - s0, y1 - y0, s0 - unit.from, y0 - floor, unit, [run[0] - unit.from, run[1] - unit.from], door);
    face(glassB, F, s0, s1, y0, y1, o, { u0: 0, u1: 1, v0: 0, v1: 1 }, frame);
    glassB.pane = null;
  };

  const glowPool = (F: Frame, s0: number, s1: number, depth: number) => {
    const r: UvRect = { u0: 0, u1: 1, v0: 0, v1: 1 };
    glowB.quad(F.p(s0, 0.07, depth), F.p(s1, 0.07, depth), F.p(s1, 0.07, 0.15), F.p(s0, 0.07, 0.15), r, WHITE, [0, 1, 0]);
  };

  for (const job of jobs) {
    curBld = job.bIdx + 1;
    curFoot = null;
    const F = new Frame(job.ax, job.az, job.bx, job.bz);
    const L = F.len;
    if (job.mezzanine) buildMezzanine(F, L, job.mezzanine);
    if (job.ribbon) buildRibbon(F, L);
    if (job.rustic) buildAshlar(F, L, job);
    for (const b of job.blinds ?? []) {
      const m = L / 2;
      awnB.hang(b.y1, 0.012);
      face(awnB, F, m + b.s0, m + b.s1, b.y0, b.y1, b.o, R('plain'), new THREE.Color(b.col));
      if (b.text) writeText(awnLetterB, F, b.text, { face: 'classic', caps: true, track: 0.06 }, m + (b.s0 + b.s1) / 2, (b.y0 + b.y1) / 2, b.o + 0.01, b.s1 - b.s0 - 0.3, 0.4, new THREE.Color(b.textCol ?? '#d6b45c'), 0.3);
    }
    const grid = axisLayout(L, job.bayW);
    if (!grid) continue;
    const { margin, n, w } = grid;
    const bays: Bay[] = Array.from({ length: n }, () => ({ owner: -1 }));
    const bayAt = (s: number) => Math.min(n - 1, Math.max(0, Math.floor((s - margin) / w)));
    const shopTop = job.shopTop ?? Math.min(job.gfTop - 0.55, 3.75);
    if (shopTop < 2.4) continue;

    if (job.portalS !== null && w >= 2.2 && job.archetype !== 'historic_stone' && !job.overlay) bays[bayAt(L - job.portalS)].owner = -2;
    for (const [b0, b1] of job.blocked ?? []) {
      for (let k = 0; k < n; k++) {
        const overlap = Math.min(margin + (k + 1) * w, L - b0) - Math.max(margin + k * w, L - b1);
        if (overlap > w * 0.4) bays[k].owner = -3;
      }
    }

    const pois = job.pois.map((p) => ({ poi: p.poi, s: L - p.s })).sort((a, b) => a.s - b.s);
    const span: number[] = [];
    pois.forEach(({ s }, pi) => {
      const want = bayAt(s);
      let got = -1;
      for (let d = 0; d <= 2 && got < 0; d++) {
        for (const c of d === 0 ? [want] : [want - d, want + d]) {
          if (c >= 0 && c < n && bays[c].owner === -1) {
            got = c;
            break;
          }
        }
      }
      if (got < 0) {
        stats.dropped++;
        span.push(0);
        return;
      }
      bays[got].owner = pi;
      span.push(1);
    });
    for (let round = 0; round < 3; round++) {
      pois.forEach(({ poi }, pi) => {
        const st = styles.get(poi)!;
        if (!span[pi] || span[pi] >= st.maxSpan) return;
        const idx = bays.map((b, i) => (b.owner === pi ? i : -1)).filter((i) => i >= 0);
        const lo = Math.min(...idx);
        const hi = Math.max(...idx);
        if (hi + 1 < n && bays[hi + 1].owner === -1) {
          bays[hi + 1].owner = pi;
          span[pi]++;
        } else if (lo - 1 >= 0 && bays[lo - 1].owner === -1) {
          bays[lo - 1].owner = pi;
          span[pi]++;
        }
      });
    }

    const retail = pois.length > 0 || RETAIL_STREETS.has(job.street);
    // post-war commercial blocks: continuous slim canopy (Vordach) over the shop zone
    const vordach = job.archetype === 'modern' && retail && L > 5 && job.gfTop >= 4 && !job.overlay && !pois.some(({ poi }) => styles.get(poi)!.canopy);
    const bay0 = (i: number) => margin + i * w;

    // runs of equal owner
    let i = 0;
    while (i < n) {
      const owner = bays[i].owner;
      let k = i;
      while (k + 1 < n && bays[k + 1].owner === owner && owner !== -1) k++;
      const s0 = bay0(i);
      const s1 = bay0(k + 1);
      const [fx, , fz] = F.p((s0 + s1) / 2, 0, 0.6);
      curFoot = [fx, fz];
      if (owner === -3) {
        // the hero's own architecture
      } else if (owner === -2) {
        buildPortal(F, s0, s1, job);
        stats.portals++;
      } else if (owner >= 0) {
        const { poi } = pois[owner];
        const st = styles.get(poi)!;
        model = 1 + interiors.findIndex((r) => r.building === poi.b && r.name === poi.name);
        buildShop(F, s0, s1, k - i + 1, st, shopTop, job, vordach, poi.name);
        model = 0;
        stats.placed[poi.cat] = (stats.placed[poi.cat] || 0) + 1;
      } else if (job.ribbon || job.rustic) {
        buildGeneric(F, s0, s1, shopTop, job, i);
      } else if (job.archetype === 'historic_stone' || job.overlay) {
        // monumental and hero walls keep their own openings
      } else if (retail || job.archetype === 'modern') {
        buildGeneric(F, s0, s1, shopTop, job, i);
        stats.generic++;
      } else {
        buildWindow(F, s0, s1, job);
      }
      i = k + 1;
    }
    curFoot = null;

    if (vordach) {
      const y = Math.min(shopTop - 0.05, 3.7);
      box(trimB, F, margin * 0.5, L - margin * 0.5, y, y + 0.22, 0, 1.55, R('plain'), new THREE.Color('#5a5f66'));
      box(trimB, F, margin * 0.5, L - margin * 0.5, y + 0.22, y + 0.3, 1.3, 1.58, R('plain'), new THREE.Color('#c9c4ba'));
    }
  }

  /** Raised fields around a recessed joint. The house seed selects the rail
   * heights and finish. All faces share the existing trim atlas and batch. */
  function joinery(F: Frame, mid: number, hw: number, head: number, job: StreetEdgeJob) {
    const style = job.archetype, variant = job.hash % 3;
    const wood = new THREE.Color((style === 'jugendstil' ? ['#33503d','#475956','#654329'] :
      style === 'palais' ? ['#755036','#594032','#805131'] : ['#345449','#704b34','#52372a'])[variant]);
    const shade = wood.clone().multiplyScalar(0.54), edge = wood.clone().multiplyScalar(1.25);
    const slab = (a: number, b: number, lo: number, hi: number, z: number, t: number, col: THREE.Color, of: Trim = 'plain') =>
      box(trimB, F, mid+a, mid+b, lo, hi, z, z+t, R(of), col);
    const cuts = style === 'biedermeier' ? [0, 0.35, 1] : style === 'jugendstil' ? [0, 0.28, 0.86, 1] :
      style === 'palais' ? [0, 0.22, 0.75, 1] : variant === 1 ? [0, 0.24, 0.5, 0.76, 1] : [0, 0.28, 0.47, 1];
    const top = head - 0.07;
    slab(-hw, hw, 0, 0.065, 0, 0.21, darkStone, 'stone');
    slab(-hw, hw, top, head + 0.05, 0.02, 0.07, wood);
    for (const s of [-1,1]) {
      const x = s * hw / 2, r = hw / 2 - 0.009;
      slab(x-r, x+r, 0.065, top, 0.014, 0.034, wood);
      slab(x-r, x+r, 0.07, 0.19, 0.048, 0.016, shade);
      const a = x-r+0.1, b = x+r-0.1;
      for (let j=1; j<cuts.length; j++) {
        const low = 0.24 + cuts[j-1]*(top-0.28), high = 0.16 + cuts[j]*(top-0.28);
        slab(a,b,low,high,0.048,0.021,shade);
        const glazing = style === 'jugendstil' && j === 2;
        if (glazing) {
          pane(F,mid+a+0.04,mid+b-0.04,low+0.04,high-0.04,0.074,'lace',wood);
          slab(x-0.018,x+0.018,low,high,0.069,0.025,edge);
        } else slab(a+0.035,b-0.035,low+0.035,high-0.035,0.069,0.022,edge,'panel');
      }
      const u=s*0.08;
      slab(u-0.025,u+0.025,0.93,1.22,0.048,0.015,brass,'gilt');
      slab(u-0.014,u+0.014,1.08,1.145,0.063,0.055,brass,'gilt');
      slab(u-0.048,u+0.048,1.09,1.13,0.118,0.022,brass,'gilt');
    }
    return wood;
  }

  function buildPortal(F: Frame, s0: number, s1: number, job: StreetEdgeJob) {
    const mid = (s0 + s1) / 2;
    const arched = job.archetype === 'palais' || job.archetype === 'gruenderzeit' || job.archetype === 'jugendstil';
    if (job.archetype === 'modern') {
      const hw = Math.min(1.2, (s1 - s0) / 2 - 0.3);
      const steel = new THREE.Color('#3a3c40');
      enter(F, mid - hw - 1.2, mid + hw + 1.2);
      pane(F, mid - hw, mid, 0, 2.8, 0.04, 'hotel', steel, true);
      pane(F, mid, mid + hw, 0, 2.8, 0.04, 'hotel', steel, true);
      // Anodised aluminium shop entrance or the paired full-height pulls of a glazed lobby.
      const lobby = job.hash % 2 === 0, grip = lobby ? brass : steel;
      box(trimB, F, mid-hw, mid+hw, 0, 0.05, 0, 0.18, R('stone'), darkStone);
      for (const s of [-1,1]) {
        const x = mid + s*0.095;
        if (!lobby) box(trimB, F, mid+s*hw/2-hw/2, mid+s*hw/2+hw/2, 0.05, 0.29, 0.04, 0.08, R('plain'), steel);
        for (const y of [0.9,1.35]) box(trimB, F, x-0.014, x+0.014, y, y+0.03, 0.04, 0.14, R('pole'), grip);
        box(trimB, F, x-0.019, x+0.019, lobby ? 0.52 : 0.82, lobby ? 1.86 : 1.46, 0.13, 0.17, R('pole'), grip);
      }
      box(trimB, F, mid - hw - 0.4, mid + hw + 0.4, 2.85, 3.0, 0, 1.2, R('plain'), steel);
      return;
    }
    const h = arched ? Math.min(job.gfTop - 0.35, 3.95) : 3.0;
    // On a low ground floor, keep room for the clear height below the fanlight.
    const hw = Math.min(arched ? Math.min(1.5, h - 2.12) : 1.0, (s1 - s0) / 2 - 0.35);
    const jamb = 0.32;
    const sc = job.archetype === 'palais' ? stone : stone.clone().lerp(darkStone, 0.25);
    const spring = arched ? h - hw : 2.45;
    const wood = joinery(F, mid, hw, spring, job);
    skirt(F, mid - hw - jamb, mid + hw + jamb, 0.18);
    for (const [a, b] of [[mid - hw - jamb, mid - hw], [mid + hw, mid + hw + jamb]]) {
      box(trimB, F, a, b, 0, arched ? spring : h, 0, 0.16, R('stone'), sc);
      box(trimB, F, a - 0.03, b + 0.03, 0, 0.38, 0, 0.2, R('stone'), sc);
      if (arched) box(trimB, F, a - 0.04, b + 0.04, spring - 0.14, spring + 0.02, 0, 0.21, R('stone'), stone);
    }
    if (arched) {
      enter(F, mid - hw - 0.4, mid + hw + 0.4);
      fanlight(F, mid, spring + 0.05, hw, wood, 'hotel');
      ring(trimB, F, mid, spring, hw, hw + jamb, 0, 0.15, 0, Math.PI, 12, R('stone'), sc);
      box(trimB, F, mid - 0.19, mid + 0.19, h - 0.08, h + 0.42, 0, 0.22, R('stone'), stone);
    } else {
      enter(F, mid - hw - 0.4, mid + hw + 0.4);
      pane(F, mid - hw, mid + hw, spring + 0.05, h, 0.03, 'lace', wood);
      box(trimB, F, mid - hw - jamb, mid + hw + jamb, h, h + 0.22, 0, 0.16, R('stone'), sc);
      box(trimB, F, mid - hw - jamb - 0.12, mid + hw + jamb + 0.12, h + 0.22, h + 0.36, 0, 0.26, R('stone'), stone);
    }
    if (job.houseNumber) {
      // blue enamel plate: beside an arch, over a straight door
      const ps = arched ? mid + hw + jamb + 0.24 : mid;
      const py = arched ? spring + 0.35 : h + 0.54;
      if (!arched || ps + 0.2 < s1) {
        face(trimB, F, ps - 0.2, ps + 0.2, py - 0.15, py + 0.15, 0.02, R('plateShort'), WHITE);
        writeText(letterB, F, job.houseNumber, { face: 'bold' }, ps, py, 0.026, 0.28, 0.17, WHITE, 0.15);
      }
    }
  }

  /** the foot goes on below the pavement where the street falls away */
  function skirt(F: Frame, s0: number, s1: number, o: number) {
    if (o > 0.1) return box(trimB, F, s0, s1, -0.5, 0.02, 0, o, R('plain'), darkStone);
    face(trimB, F, s0, s1, -0.5, 0.02, o, R('plain'), darkStone);
  }

  /** half-round glazing with radiating bars */
  function fanlight(F: Frame, s: number, y: number, r: number, frame: THREE.Color, kind: Exclude<DisplayTile, 'vacant'>) {
    const n = 12;
    const c = frame.clone().multiplyScalar(0.8);
    glassB.pane = roomOf(kind, 2 * r, 3 * r, s - r - unit.from, y - 0.18 * r, unit, [0, 0], false, true);
    for (let k = 0; k < n; k++) {
      const p = (t: number): [number, number] => [-Math.cos((t * Math.PI) / n) * r, Math.sin((t * Math.PI) / n) * r];
      const uv = ([a, b]: [number, number]): [number, number] => [0.5 + a / (2 * r), 0.06 + b / (3 * r)];
      const [p0, p1] = [p(k), p(k + 1)];
      glassB.tri([F.p(s, y, 0.03), F.p(s + p1[0], y + p1[1], 0.03), F.p(s + p0[0], y + p0[1], 0.03)], [uv([0, 0]), uv(p1), uv(p0)], frame, F.out);
    }
    glassB.pane = null;
    ring(trimB, F, s, y, r - 0.07, r, 0.02, 0.09, 0, Math.PI, n, R('plain'), frame, true);
    ring(trimB, F, s, y, 0.01, r * 0.24, 0.02, 0.07, 0, Math.PI, 6, R('plain'), frame, true);
    for (let k = 1; k < 6; k++) {
      const t = (k * Math.PI) / 6, [ds, dy] = [-Math.cos(t), Math.sin(t)], w = 0.02;
      const at = (q: number, e: number) => F.p(s + ds * q - dy * e, y + dy * q + ds * e, 0.07);
      trimB.quad(at(r * 0.2, -w), at(r - 0.05, -w), at(r - 0.05, w), at(r * 0.2, w), R('plain'), c, F.out);
    }
  }

  function buildMezzanine(F: Frame, L: number, m: Mezzanine) {
    const frame = new THREE.Color(m.frameCol);
    const topCol = new THREE.Color(m.topCol);
    const gold = new THREE.Color('#d6b04d');
    box(trimB, F, 0, L, m.y0, m.y1, 0, m.o, R('plain'), frame);
    const n = Math.max(1, Math.round(L / 3.4));
    const w = L / n;
    const pil = m.pilasters ? 0.28 : 0.05;
    for (let k = 0; k < n; k++) {
      const [a, b] = [k * w + pil, (k + 1) * w - pil];
      const parts = Math.max(1, Math.round((b - a) / 0.85));
      enter(F, k * w, (k + 1) * w);
      for (let j = 0; j < parts; j++) pane(F, a + ((b - a) * j) / parts, a + ((b - a) * (j + 1)) / parts, m.y0 + 0.12, m.y1 - 0.1, m.o + 0.02, 'ribbon', frame, false, [a, b], m.y0 - 0.5);
    }
    if (m.pilasters) {
      const yc = (m.y0 + m.y1) / 2;
      for (let k = 0; k <= n; k++) {
        const s = Math.min(L - 0.24, Math.max(0.24, k * w));
        box(trimB, F, s - 0.24, s + 0.24, m.y0, m.y1, m.o, m.o + 0.06, R('plain'), topCol);
        box(trimB, F, s - 0.13, s + 0.13, yc - 0.17, yc + 0.17, m.o + 0.06, m.o + 0.09, R('gilt'), gold);
      }
      box(trimB, F, 0, L, m.y0 - 0.3, m.y0, 0, m.o + 0.1, R('plain'), topCol);
    }
    box(trimB, F, 0, L, m.y1, m.top, 0, m.o + m.topDepth, R('plain'), topCol);
    if (m.text) writeText(letterB, F, m.text, { face: 'classic', caps: true, track: 0.08 }, L / 2, (m.y1 + m.top) / 2, m.o + m.topDepth + 0.01, L - 1, (m.top - m.y1) * 0.8, gold);
    if (m.railing) {
      const o = m.o + m.topDepth - 0.06;
      for (const y of [m.top + 0.12, m.top + 0.72]) box(trimB, F, 0, L, y, y + 0.06, o - 0.04, o, R('pole'), iron);
      const bars = Math.max(1, Math.round(L / 0.45));
      for (let k = 0; k <= bars; k++) {
        const s = Math.min(L - 0.02, Math.max(0.02, (k * L) / bars));
        face(trimB, F, s - 0.03, s + 0.03, m.top, m.top + 0.78, o, R('pole'), iron);
      }
    }
  }

  function buildRibbon(F: Frame, L: number) {
    face(trimB, F, 0, L, 0, 3.4, 0.012, R('plain'), new THREE.Color('#c9cac7'));
    box(trimB, F, 0, L, 3.4, 4.67, 0, 0.05, R('plain'), new THREE.Color('#161616'));
  }

  function buildAshlar(F: Frame, L: number, job: StreetEdgeJob) {
    face(trimB, F, 0, L, 0, job.gfTop, 0.006, R('plain'), job.wallCol.clone().multiplyScalar(0.68));
    const rows = Math.round(job.gfTop / 0.58);
    const h = job.gfTop / rows;
    const n = Math.max(1, Math.round(L / 1.5));
    const w = L / n;
    for (let r = 0; r < rows; r++) {
      for (let k = r % 2 ? 0 : -0.5; k < n; k++) {
        const s0 = Math.max(0, k * w);
        const s1 = Math.min(L, (k + 1) * w);
        const shade = 0.96 + (((r * 7 + Math.floor(k + 1) * 13) % 5) / 5) * 0.08;
        face(trimB, F, s0 + 0.03, s1 - 0.03, r * h, (r + 1) * h - 0.11, 0.012, R('stone'), job.wallCol.clone().multiplyScalar(shade));
      }
    }
  }

  function buildWindow(F: Frame, s0: number, s1: number, job: StreetEdgeJob) {
    const mid = (s0 + s1) / 2;
    const hw = Math.min(0.75, (s1 - s0) / 2 - 0.5);
    if (hw < 0.3) return;
    const sc = job.archetype === 'palais' ? stone : stone.clone().lerp(darkStone, 0.3);
    face(trimB, F, mid - hw, mid + hw, 1.1, 3.0, 0.02, R('barred'), WHITE);
    // Dorotheergasse, reference/streets/heroes/dorotheum/shop-2.jpg.
    // Where dates are unknown use the architectural period of the front.
    const old = job.archetype === 'palais' || job.archetype === 'biedermeier' || job.archetype === 'gruenderzeit';
    const pattern = Math.abs(job.hash) % 3;
    const steel = R('plain'), rust = new THREE.Color('#6a4230');
    const count = Math.round(2 * hw / (old ? 0.11 : 0.19));
    const pitch = 2 * hw / count, bottom = 1.139;
    const rails = [bottom, 2.05, old ? 2.81 + 0.025 * pattern : 2.87];
    // Ends buried in the jamb, leaded square sockets at the reveal.
    for (const y of rails) {
      box(grilles, F, mid - hw - 0.023, mid + hw + 0.023, y - 0.013, y + 0.013, 0.041, 0.069, steel, iron);
      for (const sign of [-1, 1]) {
        const x = mid + sign * hw;
        box(grilles, F, x - 0.022, x + 0.022, y - 0.023, y + 0.023, 0.026, 0.079, steel, rust);
      }
    }
    const wash = sc.clone().lerp(rust, 0.35);
    for (let i = 0; i < count; i++) {
      const bend = Math.sin(job.hash + mid * 13 + i * 73);
      const x = mid - hw + (i + 0.5) * pitch + 0.002 * bend;
      const w = 0.008 + 0.0006 * bend;
      box(grilles, F, x - w, x + w, bottom, 3.018, 0.046, 0.064, steel, iron);
      // Raised diamond heads over the pierced rails, in the same iron batch.
      for (const y of rails) {
        const tone = y === bottom ? rust : iron.clone().multiplyScalar(1.65 + bend * 0.2);
        const a = F.p(x - 0.019, y, 0.066), b = F.p(x + 0.019, y, 0.066), c = F.p(x, y, 0.079);
        const uv: Array<[number, number]> = [[0, 0], [1, 0], [0, 1]];
        for (const sign of [-1, 1]) {
          const v = F.p(x, y + sign * 0.02, 0.062);
          const normal: Vec3 = [F.nx * 0.8, sign * 0.6, F.nz * 0.8];
          grilles.tri(sign > 0 ? [a, c, v] : [a, v, c], uv, tone, normal);
          grilles.tri(sign > 0 ? [c, b, v] : [c, v, b], uv, tone, normal);
        }
      }
      if (old && i % 2 === 0 && i + 1 < count) {
        // Inward C, inverted C or alternating scrolls. The outer turn
        // meets both uprights, the tail turns back towards the centre.
        const r = pitch / 2, y = rails[2] + r + 0.004;
        const start = pattern === 1 || (pattern === 2 && i % 4) ? 0 : -Math.PI;
        ring(grilles, F, x + r, y, r - 0.01, r, 0.048, 0.062, start, start + 2.5 * Math.PI, 16, steel, iron, false, r * 0.67);
      }
      // A short taper at the drip line below each weathered joint.
      if (bend > 0) {
        const p = (offset: number, h: number) => F.p(x + offset, h, 0.1405);
        trimB.quad(p(-0.002, 1.084 - bend * 0.072), p(0.002, 1.084 - bend * 0.072), p(0.009, 1.1), p(-0.01, 1.1), steel, wash, F.out);
      }
    }
    box(trimB, F, mid - hw - 0.14, mid + hw + 0.14, 0.95, 1.1, 0, 0.14, R('stone'), sc);
    box(trimB, F, mid - hw - 0.14, mid - hw, 1.1, 3.0, 0, 0.08, R('stone'), sc);
    box(trimB, F, mid + hw, mid + hw + 0.14, 1.1, 3.0, 0, 0.08, R('stone'), sc);
    box(trimB, F, mid - hw - 0.2, mid + hw + 0.2, 3.0, 3.18, 0, 0.14, R('stone'), sc);
  }

  function buildGeneric(F: Frame, s0: number, s1: number, shopTop: number, job: StreetEdgeJob, bayIdx: number) {
    const h = (job.hash + bayIdx * 7) % 13;
    const tiles: DisplayTile[] = ['generic', 'generic2', 'fashion2', 'gift', 'shoes', 'generic', 'art', 'beauty', 'food', 'bags', 'generic2', 'home', 'fashion'];
    const modern = job.archetype === 'modern' || h % 3 === 0;
    const frameCols = ['#2b2420', '#1f2a24', '#3a2a20', '#25272b', '#4a1f1f'];
    if (job.ribbon) {
      enter(F, s0, s1);
      pane(F, s0 + 0.1, s1 - 0.1, 0.12, 3.3, 0.03, tiles[h], new THREE.Color('#1e2226'));
      return;
    }
    const st: ShopStyle = {
      label: '',
      setting: PLAIN,
      frame: modern ? 'modern' : 'wood',
      frameCol: new THREE.Color(modern ? '#34373b' : frameCols[h % frameCols.length]),
      letterCol: WHITE,
      letters: 'none',
      display: tiles[h],
      maxSpan: 1,
      lit: tiles[h] !== 'vacant',
    };
    if (job.rustic) {
      st.frame = 'stone';
      st.frameCol = job.wallCol.clone();
    } else if (LUXURY_STREETS.has(job.street) && h % 4 === 1) {
      // black granite, green or red marble, as on the older portals of these streets
      st.frame = 'stone';
      st.frameCol = new THREE.Color(['#1d1c1f', '#2a3a33', '#46302b'][h >> 2]);
    }
    buildShop(F, s0, s1, 1, st, shopTop, job);
  }

  /** panes no wider than sheets of glass are made */
  function glaze(F: Frame, s0: number, s1: number, y0: number, y1: number, o: number, kind: DisplayTile, frame: THREE.Color, door = false) {
    // The bookshop has a pair of narrow panes on each side of its door.
    const books = model && interiors[model - 1].slug === 'dombuchhandlung';
    const n = door ? (s1 - s0 > 1.5 ? 2 : 1) : books ? 2 : Math.max(1, Math.round((s1 - s0) / 2.4));
    for (let k = 0; k < n; k++) pane(F, s0 + ((s1 - s0) * k) / n, s0 + ((s1 - s0) * (k + 1)) / n, y0, y1, o, kind, frame, door, [s0, s1]);
  }

  /**
   * Front of polished stone (or, for a shop's second front, of plain stone) after the portals on the Graben: flanks that round into the opening,
   * windows framed in bronze or wood on a low plinth, the door between them and further back, raised letters on the slab above.
   */
  function stonePortal(F: Frame, a: number, b: number, nb: number, st: ShopStyle, shopTop: number, dark: boolean, sign: [number, number] | null) {
    const fc = st.frameCol;
    const tex = R(dark ? 'polish' : 'stone');
    const sash = st.sash ?? bronze;
    const [oS, oG, oD] = [dark ? 0.24 : 0.14, 0.09, 0.03];
    const head = Math.min(0.95, Math.max(0.6, shopTop * 0.25));
    const top = shopTop - head;
    const plinth = st.cases ? 0.44 : 0.32;
    const flank = Math.min(0.85, Math.max(0.3, (b - a) * (st.cases ? 0.19 : 0.1)));
    const bend = dark ? Math.min(0.32, flank * 0.42) : 0;
    const bw = (b - a) / nb;
    const doorBay = Math.floor((nb - 1) / 2);
    box(trimB, F, a, b, top, shopTop, 0.02, oS, tex, st.fasciaCol && dark ? st.fasciaCol : fc);
    box(trimB, F, a - 0.03, b + 0.03, shopTop, shopTop + 0.06, 0.02, oS + 0.035, tex, fc);
    /** upright edge of the stone from (s, o) round to the window; to: +1 rightwards */
    const round = (s: number, y0: number, y1: number, to: number, o0: number, o1: number, w: number) => {
      const n = w > 0.2 ? 8 : 5;
      for (let k = 0; k < n; k++) {
        const [p, q] = [(k / n) * (Math.PI / 2), ((k + 1) / n) * (Math.PI / 2)];
        const at = (t: number): [number, number] => [s + to * Math.sin(t) * w, o1 + (o0 - o1) * Math.cos(t)];
        const [[sa, oa], [sb, ob]] = [at(p), at(q)];
        const m = (p + q) / 2;
        const out: Vec3 = [F.nx * Math.cos(m) + F.dx * to * Math.sin(m), 0, F.nz * Math.cos(m) + F.dz * to * Math.sin(m)];
        trimB.quad(F.p(sa, y0, oa), F.p(sb, y0, ob), F.p(sb, y1, ob), F.p(sa, y1, oa), tex, fc, out);
        if (y1 < 1) trimB.quad(F.p(sa, y1, oa), F.p(sb, y1, ob), F.p(sb, y1, 0.02), F.p(sa, y1, 0.02), tex, fc, [0, 1, 0]);
      }
    };
    /** window or door in its frame, whose bars stand out before the glass */
    const framed = (x0: number, x1: number, y0: number, y1: number, o: number, door = false) => {
      const [t, d] = [0.05, 0.035];
      glaze(F, x0, x1, y0, y1, o, st.display, sash, door);
      for (const x of [x0, x1 - t]) box(trimB, F, x, x + t, y0, y1, o, o + d, R('plain'), sash);
      box(trimB, F, x0 + t, x1 - t, y1 - t, y1, o, o + d, R('plain'), sash);
      box(trimB, F, x0 + t, x1 - t, y0, y0 + (door ? 0.2 : t), o, o + d, R('plain'), sash);
      if (y1 - y0 > 2.2) box(trimB, F, x0 + t, x1 - t, y0 + (door ? 2.2 : y1 - y0 - 0.5), y0 + (door ? 2.2 : y1 - y0 - 0.5) + 0.04, o, o + d, R('plain'), sash);
      if (door) box(trimB, F, x0 + 0.09, x0 + 0.12, 0.85, 1.45, o + d, o + d + 0.05, R('pole'), brass);
    };
    /** flank after Loos: two round shafts side by side, a groove between them that closes in a point under the slab */
    const fluted = (l: number, r: number, left: boolean) => {
      const w = r - l;
      const at = (t: number) => (left ? l + t * w : r - t * w);
      const deep = 0.13;
      // t from the corner of the house to the window
      const lay = (t: number) => {
        if (t < 0.26) return oS;
        if (t < 0.52) return oG + 0.02 + (oS - oG - 0.02) * Math.sqrt(Math.max(0, 1 - ((t - 0.26) / 0.26) ** 2));
        const q = (t - 0.52) / 0.48;
        return oS - 0.015 - deep * (2 * Math.abs(q - 0.42)) ** 3;
      };
      const [n, y0, ys] = [26, plinth, top - 0.02];
      const stop = (t: number) => ys - 0.36 * Math.max(0, 1 - Math.abs(t - 0.52) / 0.13) ** 2.2;
      box(trimB, F, l, r, 0, plinth, 0.02, oS + 0.02, tex, fc);
      for (let i = 0; i < n; i++) {
        const [t, u] = [i / n, (i + 1) / n];
        const [p, q] = left ? [t, u] : [u, t];
        trimB.quad(F.p(at(p), y0, lay(p)), F.p(at(q), y0, lay(q)), F.p(at(q), stop(q), lay(q)), F.p(at(p), stop(p), lay(p)), tex, fc, F.out);
        trimB.quad(F.p(at(p), stop(p), lay(p)), F.p(at(q), stop(q), lay(q)), F.p(at(q), top, oS), F.p(at(p), top, oS), tex, fc, F.out);
      }
      const [e, f] = [at(0), at(1)];
      for (const [x, d] of [[e, lay(0)], [f, lay(1)]]) trimB.quad(F.p(x, y0, 0.02), F.p(x, y0, d), F.p(x, top, d), F.p(x, top, 0.02), tex, fc, (x === l ? [-F.dx, 0, -F.dz] : [F.dx, 0, F.dz]) as Vec3);
    };
    for (let k = 0; k <= nb; k++) {
      const x = a + k * bw;
      const [l, r] = k === 0 ? [a, a + flank] : k === nb ? [b - flank, b] : [x - 0.2, x + 0.2];
      const [bl, br] = [k === 0 ? 0 : bend, k === nb ? 0 : bend];
      if (st.cases && dark && (k === 0 || k === nb)) {
        fluted(l, r, k === 0);
        showcase(F, (l + r) / 2, Math.min(0.28, (r - l) / 2 - 0.05), oS);
        continue;
      }
      box(trimB, F, l + bl, r - br, 0, top, 0.02, oS, tex, fc);
      if (br) round(r - br, 0, top, 1, oS, oG, br);
      if (bl) round(l + bl, 0, top, -1, oS, oG, bl);
      if (st.cases && (k === 0 || k === nb)) {
        const w = Math.min(0.28, (r - l) / 2 - 0.05), m = k === 0 ? l + 0.06 + w : r - 0.06 - w;
        if (w > 0.14) showcase(F, m, w, oS);
      }
    }
    for (let k = 0; k < nb; k++) {
      const x0 = a + k * bw + (k === 0 ? flank : 0.2);
      const x1 = a + (k + 1) * bw - (k === nb - 1 ? flank : 0.2);
      const W = x1 - x0;
      if (W < 0.3) continue;
      const shown = (p: number, q: number, l: boolean, r: boolean) => {
        if (q - p < 0.25) return;
        const e = Math.min(0.14, (q - p) / 3);
        box(trimB, F, p + (l ? e : 0), q - (r ? e : 0), 0, plinth, 0.02, oS + 0.02, tex, fc);
        if (l) round(p + e, 0, plinth, -1, oS + 0.02, oD, e);
        if (r) round(q - e, 0, plinth, 1, oS + 0.02, oD, e);
        framed(p, q, plinth, top, oG);
      };
      if (k !== doorBay || st.display === 'vacant' || st.noDoor) {
        shown(x0, x1, false, false);
        continue;
      }
      const dw = Math.min(1.05, W * 0.42);
      const d0 = W > 2 ? (x0 + x1 - dw) / 2 : x1 - dw;
      shown(x0, d0, false, true);
      shown(d0 + dw, x1, true, false);
      face(trimB, F, d0, d0 + dw, 0, 0.06, oS, tex, fc);
      trimB.quad(F.p(d0, 0.06, oS), F.p(d0 + dw, 0.06, oS), F.p(d0 + dw, 0.06, oD), F.p(d0, 0.06, oD), tex, fc, [0, 1, 0]);
      framed(d0, d0 + dw, 0.06, top, oD, true);
    }
    // larvikite: flakes of feldspar that catch the light
    if (st.cases && dark) {
      const [seed, blue] = [Math.abs(F.p(a, 0, 0)[0] * 13), [new THREE.Color('#5d6874'), new THREE.Color('#3f464e'), new THREE.Color('#7d8791')]];
      for (let k = 0; k < 420; k++) {
        const rnd = (j: number) => ((Math.sin((k * 3 + j) * 127.1 + seed) * 43758.5453) % 1 + 1) % 1;
        const [x, y, q] = [a + 0.02 + rnd(0) * (b - a - 0.04), top + 0.02 + rnd(1) * (head - 0.04), 0.003 + rnd(2) * 0.005];
        face(trimB, F, x - q, x + q, y - q * 0.8, y + q * 0.8, oS + 0.0015, R('plain'), blue[k % 3]);
      }
    }
    if (!sign || !st.label) return;
    const col = lettering(st.letterCol, st.fasciaCol && dark ? st.fasciaCol : fc).clone();
    if (dark && !col.equals(WHITE)) col.multiplyScalar(1.2);
    const m = (sign[0] + sign[1]) / 2, w = sign[1] - sign[0] - (st.crest === 'arms' ? 1.5 : 0.5);
    // letters of cast metal, 2 cm thick
    [0.55, 0.7, 1].forEach((lit, i) =>
      writeText(st.litSign ? litLetterB : letterB, F, st.label, st.setting, m, top + head * (st.sub ? 0.63 : 0.5), oS + 0.004 + i * 0.008, w, head * 0.66, col.clone().multiplyScalar(lit), !st.sub ? 0.4 : dark ? 0.46 : 0.3));
    if (st.sub) writeText(letterB, F, st.sub, { face: 'grotesk', caps: true, track: 0.06 }, m, top + head * 0.2, oS + 0.006, w, head * 0.2, col, 0.1);
    if (st.crest === 'arms') for (const x of [a + 0.42, b - 0.42]) coatOfArms(F, x, top + head * 0.38, head * 0.5, oS + 0.004, x > m);
    if (st.crest === 'ends') for (const x of [a + 0.35, b - 0.35]) box(trimB, F, x - 0.2, x + 0.2, top + 0.12, shopTop - 0.12, oS, oS + 0.05, R('gilt'), brass);
  }

  /** flat glazed case on the stone, pale inside, with folded goods on three shelves */
  function showcase(F: Frame, s: number, w: number, o: number) {
    const [y0, y1, d] = [1.08, 2.04, 0.1];
    box(trimB, F, s - w, s + w, y0, y1, o, o + 0.02, R('plain'), new THREE.Color('#cfc7b6'));
    for (const x of [s - w, s + w - 0.025]) box(trimB, F, x, x + 0.025, y0, y1, o, o + d, R('plain'), bronze);
    box(trimB, F, s - w, s + w, y0 - 0.025, y0, o, o + d, R('plain'), bronze);
    box(trimB, F, s - w - 0.02, s + w + 0.02, y1, y1 + 0.07, o, o + d + 0.02, R('plain'), bronze);
    const goods = ['#b8708c', '#8fa6c8', '#5b4a86', '#d8d2c8', '#8a2f3c', '#3b4a63'];
    const first = Math.abs(Math.round(F.p(s, 0, 0)[0] * 7));
    for (let k = 0; k < 3; k++) {
      const y = y0 + 0.02 + (k * (y1 - y0)) / 3;
      if (k) box(trimB, F, s - w + 0.025, s + w - 0.025, y - 0.012, y, o, o + d - 0.02, R('plain'), new THREE.Color('#8d8576'));
      for (let j = 0; j < 3; j++) {
        const c = new THREE.Color(goods[(first + k * 2 + j) % goods.length]);
        const [x, q] = [s + (j - 1) * w * 0.12, w * (0.72 - 0.13 * j)];
        box(trimB, F, x - q, x + q, y + j * 0.05, y + (j + 1) * 0.05, o + 0.02, o + d - 0.025 - j * 0.008, R('awning'), c);
      }
    }
  }

  function buildShop(F: Frame, s0: number, s1: number, nb: number, st: ShopStyle, shopTop: number, job: StreetEdgeJob, vordach = false, house = '') {
    if (st.annex && nb > 1 && !job.overlay) {
      const m = s0 + (s1 - s0) * st.annex.share;
      buildShop(F, s0, m, 1, { ...st, annex: undefined, cases: false, crest: undefined, frameCol: st.annex.col, fasciaCol: undefined, letterCol: new THREE.Color('#77716a'), litSign: false, sub: st.annex.sub, sash: bronze, blade: undefined, flags: undefined }, shopTop, job, vordach, house);
      return buildShop(F, m, s1, 1, { ...st, annex: undefined }, shopTop, job, vordach, house);
    }
    const a = s0 + 0.14;
    const b = s1 - 0.14;
    enter(F, a, b);
    const bw = (b - a) / nb;
    const doorBay = Math.floor((nb - 1) / 2);
    const fc = st.frameCol;
    const label = st.label;
    const lettersTarget = st.litSign ? litLetterB : letterB;
    // a canopy would hide the wall above the windows, so the sign stands on its front edge
    const signed = !!label && st.letters !== 'none' && st.letters !== 'sill' && !vordach;
    // between the columns of a photographed front, where they leave most room
    const [na, ne] = (job.names ?? []).map(([p, q]) => [Math.max(a, p), Math.min(b, q)]).filter(([p, q]) => q - p > 0.8).sort((p, q) => q[1] - q[0] - (p[1] - p[0]))[0] ?? [a, b];
    const nm = (na + ne) / 2, nw = ne - na;
    if (label && vordach && st.letters !== 'none') {
      const y = Math.min(shopTop - 0.05, 3.7);
      const bg = st.fasciaCol ?? (legible(st.letterCol, fc) ? fc : new THREE.Color('#1c1c1c'));
      box(trimB, F, a, b, y - 0.04, y + 0.48, 1.5, 1.62, R('plain'), bg);
      writeText(lettersTarget, F, label, st.setting, (a + b) / 2, y + 0.22, 1.625, b - a - 0.2, 0.36, lettering(st.letterCol, bg), 0.32);
    }

    // modern fronts: sign board and window head
    const board = !signed ? undefined : st.fasciaCol ?? (!legible(st.letterCol, job.wallCol) && legible(st.letterCol, fc) ? fc : undefined);
    const top = board ? Math.min(shopTop - 0.45, job.gfTop - 0.92) : shopTop - 0.45;

    if (job.overlay === 'signs') {
      const y = job.signY ?? shopTop + 0.3;
      const hh = job.signH ?? 0.5;
      if (job.glassY && st.display !== 'vacant') {
        for (let k = 0; k < nb; k++) {
          const x0 = a + k * bw + 0.25;
          const x1 = a + (k + 1) * bw - 0.25;
          if (x1 - x0 > 0.4) glaze(F, x0, x1, job.glassY[0], job.glassY[1], 0.03, st.display, fc, k === doorBay && !!st.door);
        }
      }
      if (label && st.letters !== 'none') {
        if (st.fasciaCol) {
          box(trimB, F, a, b, y - hh / 2, y + hh / 2, 0, 0.06, R('plain'), st.fasciaCol);
          writeText(lettersTarget, F, label, st.setting, (a + b) / 2, y, 0.066, b - a - 0.25, hh * 0.7, st.letterCol);
        } else {
          writeText(lettersTarget, F, label, st.setting, (a + b) / 2, y, 0.03, Math.max(b - a - 0.7, (b - a) * 0.7), hh, st.letterCol, 0.6);
        }
      }
    } else if (st.frame === 'modern') {
      face(trimB, F, a - 0.06, b + 0.06, 0.0, top + 0.12, 0.012, R('plain'), fc);
      // The gate leaves only 6.22 m of the projected 8.56 m bookshop.
      // Align the entrance with the clear aisle between the book tables.
      const bookshop = model && interiors[model - 1].slug === 'dombuchhandlung';
      if (bookshop) {
        const aisle = (a + b) * 0.5 + 1.02;
        glaze(F, a + 0.06, aisle - 0.48, 0.12, top, 0.03, st.display, fc);
        glaze(F, aisle - 0.4, aisle + 0.4, 0.02, top, 0.03, st.display, fc, true);
        glaze(F, aisle + 0.48, b - 0.06, 0.12, top, 0.03, st.display, fc);
        for (const x of [aisle - 0.44, aisle + 0.44])
          box(trimB, F, x - 0.04, x + 0.04, 0, top, 0.012, 0.06, R('plain'), fc);
      } else for (let k = 0; k < nb; k++) {
        const x0 = a + k * bw + 0.06;
        const x1 = a + (k + 1) * bw - 0.06;
        if (k === doorBay && st.display !== 'vacant') {
          const dm = x0 + (x1 - x0) * 0.72;
          glaze(F, x0, dm - 0.04, 0.12, top, 0.03, st.display, fc);
          glaze(F, dm + 0.04, x1, 0.02, top, 0.03, st.display, fc, true);
          box(trimB, F, dm - 0.04, dm + 0.04, 0, top, 0.012, 0.06, R('plain'), fc);
        } else {
          glaze(F, x0, x1, 0.12, top, 0.03, st.display, fc);
        }
        if (k > 0) box(trimB, F, x0 - 0.12, x0, 0, top, 0.012, 0.07, R('plain'), fc);
      }
      box(trimB, F, a - 0.06, b + 0.06, top, top + 0.12, 0.012, 0.08, R('plain'), fc);
      if (signed) {
        if (board) {
          const fasciaH = 0.66;
          box(trimB, F, a, b, top + 0.1, top + 0.14 + fasciaH, 0.0, 0.07, R('plain'), board);
          writeText(lettersTarget, F, label, st.setting, nm, top + 0.14 + fasciaH / 2, 0.076, nw - 0.3, fasciaH * 0.66, lettering(st.letterCol, board), 0.38);
        } else {
          const y0 = top + 0.18;
          const hh = Math.max(0.22, Math.min(0.7, job.gfTop - 0.25 - y0));
          writeText(lettersTarget, F, label, st.setting, nm, y0 + hh / 2, 0.03, nw - 0.2, hh * 0.9, lettering(st.letterCol, job.wallCol), 0.45);
        }
      }
    } else {
      // historic Portal casing (wood / painted / stone), projecting from the facade
      const stoneFrame = st.frame === 'stone';
      const o1 = stoneFrame ? 0.16 : 0.22;
      const riser = st.letters === 'sill' ? 1 : stoneFrame ? 0.4 : 0.55;
      const fasciaH = Math.min(0.9, Math.max(0.55, shopTop * 0.23));
      // openings of a rusticated base run straight into their arch, without a signboard
      const open = st.letters === 'sill' || (!!job.rustic && (!label || st.letters !== 'fascia'));
      const glassTop = open ? shopTop : shopTop - fasciaH;
      const pil = stoneFrame ? 0.3 : 0.24;
      const dark = stoneFrame && luma(fc) < 0.32;
      const tex = R(dark ? 'polish' : stoneFrame ? 'stone' : 'plain');
      const sash = st.sash ?? (dark ? bronze : fc);
      const arched = (job.arched || st.arched) && !vordach && st.crest !== 'fissure';
      if ((dark || st.sash) && stoneFrame && !open && !arched && st.crest !== 'fissure' && st.letters !== 'wall') {
        stonePortal(F, a, b, nb, st, shopTop, dark, signed ? [na, ne] : null);
      } else {
      if (!open) {
        box(trimB, F, a, b, glassTop, shopTop, 0.02, o1 + 0.02, tex, st.fasciaCol ?? fc);
        if (st.crest !== 'fissure') box(trimB, F, a - 0.06, b + 0.06, shopTop, shopTop + 0.1, 0.02, o1 + 0.09, tex, fc.clone().multiplyScalar(1.15));
      }
      for (let k = 0; k <= nb; k++) {
        const x = a + k * bw;
        const pw = k === 0 || k === nb ? pil : pil * 0.7;
        const xl = k === 0 ? x : k === nb ? x - pw : x - pw / 2;
        box(trimB, F, xl, xl + pw, 0, glassTop, 0.02, o1, stoneFrame ? tex : R('fluted'), fc);
      }
      // the arches take the place of the mezzanine windows
      if ((arched || st.crest === 'fissure') && job.gfTop > 6) face(trimB, F, a - 0.06, b + 0.06, shopTop, job.gfTop - 0.2, 0.008, R('plain'), job.wallCol.clone().multiply(PLASTER_TONE));
      for (let k = 0; k < nb; k++) {
        const x0 = a + k * bw + (k === 0 ? pil : (pil * 0.7) / 2);
        const x1 = a + (k + 1) * bw - (k === nb - 1 ? pil : (pil * 0.7) / 2);
        if (x1 - x0 < 0.3) continue;
        const hasDoor = k === doorBay && st.display !== 'vacant' && !st.noDoor;
        let gx1 = x1;
        if (hasDoor) {
          const dw = Math.min(1.1, (x1 - x0) * 0.42);
          gx1 = x1 - dw - 0.08;
          glaze(F, gx1 + 0.08, x1, 0.04, glassTop, 0.07, st.display, st.door === 'hoteldoor' ? brass : sash, true);
          box(trimB, F, gx1, gx1 + 0.08, 0, glassTop, 0.02, o1 - 0.04, R('plain'), fc);
          if (MENU.has(st.display) && k === nb - 1) menu(F, b - pil + 0.01, b - 0.01, o1, st.display === 'cafe' || st.display === 'bar', house || label || job.houseName || job.street);
        }
        box(trimB, F, x0, gx1, 0, riser, 0.02, o1 - 0.02, R(st.sillCol ? 'plain' : 'panel'), st.sillCol ?? fc);
        if (label && st.letters === 'sill') writeText(lettersTarget, F, label, st.setting, (x0 + gx1) / 2, 0.6, o1 - 0.01, gx1 - x0 - 0.1, 0.5, st.letterCol, 0.2);
        glaze(F, x0, gx1, riser, glassTop, 0.08, st.display, sash);
        if (arched) {
          archFanlight(F, x0, x1, open ? shopTop : shopTop + 0.1, job, st.display === 'vacant' ? 'hotel' : st.display);
        }
      }
      if (signed && st.letters === 'wall' && st.canopy) {
        writeText(lettersTarget, F, label, st.setting, (a + b) / 2, shopTop + 0.42, st.canopy.depth - 0.1, b - a, 0.8, st.letterCol);
      } else if (signed && st.letters === 'wall' && job.gfTop - shopTop > 0.75) {
        // above the crown of arched bays, otherwise straight over the shopfront
        const crown = job.arched || st.arched ? Math.min(bw / 2, job.gfTop - 0.45 - shopTop) + 0.3 : 0;
        const y0 = Math.min(shopTop + 0.14 + crown, job.gfTop - 0.6);
        const hh = Math.min(0.8, (crown || job.gfTop < 6 ? job.gfTop - 0.08 : 4.6) - y0);
        writeText(lettersTarget, F, label, st.setting, nm, y0 + hh / 2, 0.03, nw - 0.2, hh * 0.9, lettering(st.letterCol, job.wallCol), 0.55);
      } else if (signed && !open) {
        const col = lettering(st.letterCol, st.fasciaCol ?? fc);
        writeText(lettersTarget, F, label, st.setting, nm, glassTop + fasciaH * (st.sub ? 0.62 : 0.5), o1 + 0.026, nw - 0.5, fasciaH * 0.6, col, 0.38);
        if (st.sub) writeText(lettersTarget, F, st.sub, { face: 'grotesk', caps: true, track: 0.06 }, nm, glassTop + fasciaH * 0.2, o1 + 0.026, nw - 0.8, fasciaH * 0.2, col, 0.12);
      }
      const gold = brass;
      if (st.crest === 'ends') {
        for (const x of [a + 0.35, b - 0.35]) box(trimB, F, x - 0.2, x + 0.2, glassTop + 0.12, shopTop - 0.12, o1, o1 + 0.06, R('gilt'), gold);
      } else if (st.crest === 'arms') {
        for (const x of [a + 0.55, b - 0.55]) coatOfArms(F, x, glassTop + 0.1, fasciaH - 0.2, o1 + 0.022, x > (a + b) / 2);
      } else if (st.crest === 'center') {
        const m = (a + b) / 2;
        box(trimB, F, m - 0.35, m + 0.35, shopTop + 0.1, shopTop + 0.75, 0.02, o1 + 0.12, R('gilt'), gold);
        box(trimB, F, m - 0.18, m + 0.18, shopTop + 0.75, shopTop + 0.95, 0.02, o1 + 0.1, R('gilt'), gold);
      } else if (st.crest === 'fissure') {
        const granite = st.fasciaCol ?? fc;
        const yT = Math.min(glassTop + 2.3, job.gfTop - 0.3);
        box(trimB, F, a, b, shopTop, yT, 0.01, o1 + 0.02, R('plain'), granite.clone().multiplyScalar(0.8));
        slabs(F, a, b, glassTop, yT, o1 + 0.022, granite);
        for (const x of [a, b - pil]) slabs(F, x, x + pil, 0, glassTop, o1 + 0.002, granite);
        fissure(F, a + (b - a) * 0.56, glassTop, yT, o1 + 0.03);
      }
      }
    }

    if (job.overlay !== 'signs') skirt(F, a - 0.06, b + 0.06, st.frame === 'modern' ? 0.02 : 0.2);

    if (st.awning) {
      const aw = st.awning;
      const head = vordach
        ? Math.min(shopTop - 0.05, 3.7) - 0.05
        : job.overlay === 'signs'
          ? (job.signY ?? shopTop + 0.3) - (job.signH ?? 0.5) / 2 - 0.05
          : (st.frame === 'modern' ? top + 0.15 : shopTop - Math.min(0.9, Math.max(0.55, shopTop * 0.23))) - 0.02;
      const proj = aw.depth ?? (vordach ? 0.9 : 1.3);
      const drop = 0.42;
      const slope = Math.hypot(proj, drop);
      const val = 0.26;
      const o0 = vordach ? 1.5 : st.frame === 'modern' || job.overlay === 'signs' ? 0.05 : 0.24;
      const tex = R(aw.stripes ? 'stripes' : 'awning');
      const c = aw.col;
      awnB.hang(0, 0);
      awnB.quad(F.p(a, head - drop, o0 + proj), F.p(b, head - drop, o0 + proj), F.p(b, head, o0), F.p(a, head, o0), tex, c, [(F.nx * drop) / slope, proj / slope, (F.nz * drop) / slope]);
      awnB.hang(head - drop, 0.078);
      face(awnB, F, a, b, head - drop - val, head - drop, o0 + proj, R('plain'), c.clone().multiplyScalar(0.92));
      if (!vordach) for (const x of [a + 0.1, b - 0.1]) bar(trimB, F, x, [[o0, head - 0.42], [o0 + proj * 0.5, head - 0.5], [o0 + proj - 0.02, head - drop - 0.02]], 0.035, R('plain'), new THREE.Color('#c9c6be'));
      if (aw.text && label) {
        writeText(awnLetterB, F, label, st.setting, (a + b) / 2, head - drop - val / 2, o0 + proj + 0.012, b - a - 0.3, val * 0.72, lettering(aw.textCol ?? (luma(c) > 0.55 ? new THREE.Color('#3a2e24') : WHITE), c), 0.15);
      }
    }

    if (st.banner) {
      // fabric banner hanging from a pole at second-floor height, perpendicular to the facade
      const sb = b - 0.1;
      const yTop = job.gfTop + 3.4;
      awnB.hang(yTop, 0.052);
      box(trimB, F, sb - 0.025, sb + 0.025, yTop, yTop + 0.05, 0, 1.45, R('pole'), iron);
      const sheet = (s: number, y0: number, y1: number, o0: number, o1: number, k: Trim, c: THREE.Color) =>
        awnB.quad(F.p(s, y0, o1), F.p(s, y0, o0), F.p(s, y1, o0), F.p(s, y1, o1), R(k), c, F.along);
      sheet(sb, yTop - 2.7, yTop, 0.45, 1.35, 'plain', st.banner);
      for (const e of [-0.008, 0.008]) sheet(sb + e, yTop - 0.55, yTop - 0.35, 0.6, 1.2, 'gilt', st.letterCol);
    }

    if (st.canopy) {
      const y = job.overlay === 'signs' ? (job.signY ?? shopTop + 0.3) - (job.signH ?? 0.5) / 2 - 0.1 : shopTop + 0.02;
      const d = st.canopy.depth;
      box(trimB, F, a - 0.15, b + 0.15, y - 0.34, y, 0, d, R('plain'), st.canopy.col);
      if (label && st.letters !== 'wall') writeText(litLetterB, F, label, st.setting, (a + b) / 2, y - 0.17, d + 0.012, b - a, 0.24, st.canopy.textCol, 0.2);
    }

    if (st.blade && label) {
      bladeSign(F, a + 0.05, st.blade.y ?? job.gfTop + 0.6 + (st.blade.height ?? 0.5) / 2, st.blade.text ?? label, st.setting, st.blade.bg, st.blade.fg, !!st.blade.lit, st.blade.width, st.blade.height);
    }

    if (st.icon) {
      const s = st.iconAtStart ? a - 0.02 : b + 0.02;
      projectingSign(F, s, Math.min(job.gfTop + 0.15, 4.5), st.icon, st.iconSize ?? 0.62);
    }

    if (st.flags?.length) {
      const nF = st.flags.length;
      for (let k = 0; k < nF; k++) {
        const s = (a + b) / 2 + (k - (nF - 1) / 2) * Math.min(1.6, (b - a) / nF);
        flagPole(F, s, job.gfTop + 0.6);
      }
    }

    if ((st.lit || model) && st.display !== 'vacant') glowPool(F, a, b, 1.45);
  }

  function slabs(F: Frame, s0: number, s1: number, y0: number, y1: number, o: number, c: THREE.Color) {
    const [n, m] = [Math.max(1, Math.round((s1 - s0) / 0.75)), Math.max(1, Math.round((y1 - y0) / 0.6))];
    const [w, h] = [(s1 - s0) / n, (y1 - y0) / m];
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) face(trimB, F, s0 + i * w, s0 + (i + 1) * w, y0 + j * h, y0 + (j + 1) * h, o, R('granite'), c);
  }

  /** relief given by its height over the wall, h(u, v) in shares of the size, on a grid of n by m; nothing is drawn where it is not above zero */
  function relief(F: Frame, s: number, y: number, size: number, o: number, u0: number, u1: number, n: number, m: number, c: THREE.Color, h: (u: number, v: number) => number) {
    const at = (i: number, j: number) => {
      const [u, v] = [u0 + ((u1 - u0) * i) / n, j / m];
      return [u, v, h(u, v)];
    };
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      if (Math.max(...q.map((p) => p[2])) <= 0) continue;
      const [a, b, d, e] = q.map(([u, v, z]) => F.p(s + u * size, y + v * size, o + Math.max(-0.004, z * size)));
      // hollows keep the soot, edges are rubbed bright
      const mean = (q[0][2] + q[1][2] + q[2][2] + q[3][2]) / 4;
      trimB.quad(a, b, d, e, R('plain'), c.clone().multiplyScalar(0.5 + Math.min(0.75, Math.max(0, mean) * 5)), F.out);
    }
  }

  /** Pewter arms of a purveyor to the court: round shield in a mantle that hangs from two knots, under a closed crown or an open one. */
  function coatOfArms(F: Frame, s: number, y: number, h: number, o: number, open: boolean) {
    const bump = (d: number, r: number) => (d < r ? Math.sqrt(1 - (d / r) ** 2) : 0);
    relief(F, s, y, h, o, -0.5, 0.5, 30, 33, new THREE.Color('#8b9096'), (u, v) => {
      const x = Math.abs(u);
      let z = 0;
      // hanging cloth, wider and turned up in tiers below
      const half = 0.3 + 0.12 * (1 - v / 0.62) + (v < 0.17 ? 0.02 : 0);
      if (v < 0.64 && x < half && v > 0.03 + 0.05 * Math.sin(x * 9) ** 2) z = 0.07 + 0.022 * Math.sin(x * 52) + (v < 0.2 && x > 0.18 ? 0.04 * Math.abs(Math.sin(v * 48)) : 0);
      // pointed ends behind it
      if (v > 0.27 && v < 0.43 && x >= half && x < half + 0.1 * (1 - Math.abs(v - 0.32) / 0.11)) z = 0.03;
      // two swags from the middle to the knots
      const m = 0.67 - 1.1 * Math.max(0, x - 0.08) ** 1.45;
      if (x < 0.36) z = Math.max(z, 0.15 * bump(Math.abs(v - m), 0.085) + (Math.abs(v - m) < 0.08 ? 0.01 * Math.sin((v - m) * 130) : 0));
      z = Math.max(z, 0.14 * bump(Math.hypot(x - 0.41, v - 0.6), 0.065));
      // shield with its rim, and a small beast on the open one
      const d = Math.hypot(u, v - 0.29);
      if (d < 0.2) z = d > 0.17 ? 0.17 : 0.12 + (open && Math.abs(v - 0.27 - 0.05 * Math.sin(u * 22)) < 0.022 && x < 0.12 ? 0.04 : 0);
      if (v > 0.73 && v < 0.79 && x < 0.13) z = Math.max(z, 0.13);
      if (open) {
        if (v >= 0.79 && v < 0.88 + 0.07 * Math.abs(Math.cos(u * 25)) && x < 0.1 + (v - 0.79) * 0.35) z = Math.max(z, 0.1);
      } else {
        const r = Math.hypot(u / 0.13, (v - 0.8) / 0.14);
        if (v >= 0.79 && r < 1) z = Math.max(z, r > 0.72 || x < 0.018 ? 0.12 : 0.015);
        z = Math.max(z, 0.1 * bump(Math.hypot(u, v - 0.96), 0.03));
      }
      return z;
    });
  }

  /** Hollein's crack in the granite above the door: a bronze rim round a dark hollow full of steel tubes. */
  function fissure(F: Frame, s: number, y0: number, y1: number, o: number) {
    const bronze = new THREE.Color('#94713a');
    const dark = new THREE.Color('#15110d');
    // left and right edge of the rim from the bottom up, in shares of the height
    const rim = [[0, -0.02, 0.14], [0.1, -0.04, 0.2], [0.2, -0.1, 0.32], [0.32, -0.16, 0.42], [0.42, -0.17, 0.46], [0.5, -0.15, 0.42], [0.56, -0.18, 0.24], [0.64, -0.2, 0.04], [0.74, -0.17, -0.06], [0.86, -0.14, -0.08], [1, -0.14, -0.1]];
    const h = y1 - y0;
    const w = h * 0.7;
    for (let k = 0; k + 1 < rim.length; k++) {
      const [[a, l0, r0], [b, l1, r1]] = [rim[k], rim[k + 1]];
      const strip = (e: number, d: number, c: THREE.Color) =>
        trimB.quad(F.p(s + (l0 + e) * w, y0 + a * h, d), F.p(s + (r0 - e) * w, y0 + a * h, d), F.p(s + (r1 - e) * w, y0 + b * h, d), F.p(s + (l1 + e) * w, y0 + b * h, d), R('plain'), c, F.out);
      strip(0, o, bronze);
      if (k > 0 && k < 6) strip(0.05, o + 0.006, dark);
    }
    const steel = new THREE.Color('#b9b6ae');
    for (const [x, y] of [[0.02, 0.3], [0.13, 0.27], [0.24, 0.3], [0.08, 0.4], [0.19, 0.4], [0.3, 0.38], [0.13, 0.5], [0.02, 0.47]]) ring(trimB, F, s + x * w, y0 + y * h, 0.036 * w, 0.05 * w, o, o + 0.03, 0, 2 * Math.PI, 10, R('plain'), steel, true);
  }

  function projectingSign(F: Frame, s: number, y: number, icon: Icon, size: number) {
    const o0 = 0.22;
    const o1 = o0 + size;
    const r = icons.rect(icon);
    const tw = 0.05;
    const L: Vec3 = [-F.dx, 0, -F.dz];
    const yr = y + size / 2 + 0.1;
    signB.hang(yr, 0.019);
    awnB.hang(yr, 0.019);
    // both faces read from left to right
    signB.quad(F.p(s - tw, y - size / 2, o0), F.p(s - tw, y - size / 2, o1), F.p(s - tw, y + size / 2, o1), F.p(s - tw, y + size / 2, o0), r, WHITE, L);
    signB.quad(F.p(s + tw, y - size / 2, o1), F.p(s + tw, y - size / 2, o0), F.p(s + tw, y + size / 2, o0), F.p(s + tw, y + size / 2, o1), r, WHITE, F.along);
    if (!OPEN_ICONS.has(icon)) {
      const [om, q, n] = [(o0 + o1) / 2, size / 2, 18];
      for (let k = 0; k < n; k++) {
        const [a, z] = [(k * 2 * Math.PI) / n, ((k + 1) * 2 * Math.PI) / n];
        const at = (t: number, e: number) => F.p(s + e, y + Math.sin(t) * q, om + Math.cos(t) * q);
        const m = (a + z) / 2;
        awnB.quad(at(a, -tw), at(a, tw), at(z, tw), at(z, -tw), R('plain'), iron, [Math.cos(m) * F.nx, Math.sin(m), Math.cos(m) * F.nz]);
      }
    }
    // wrought-iron bracket with a scroll
    bar(trimB, F, s, [[0, yr], [o1 + 0.12, yr]], 0.035, R('plain'), iron);
    bar(trimB, F, s, [[0.02, yr + 0.12], [0.02, yr - 0.5]], 0.045, R('plain'), iron);
    const scroll: Array<[number, number]> = [];
    for (let k = 0; k <= 11; k++) {
      const t = -1.9 + k * 0.6, q = 0.17 * (1 - k / 15);
      scroll.push([0.23 - Math.cos(t) * q, yr - 0.2 + Math.sin(t) * q]);
    }
    bar(trimB, F, s, [[0.03, yr - 0.46], ...scroll], 0.024, R('plain'), iron);
    for (const o of [o0 + size * 0.2, o1 - size * 0.2]) bar(awnB, F, s, [[o, y + size * 0.36], [o, yr]], 0.018, R('plain'), iron);
  }

  /** Glazed semicircular fanlight with a stepped stone archivolt above an arched shop bay. */
  function archFanlight(F: Frame, x0: number, x1: number, yS: number, job: StreetEdgeJob, kind: Exclude<DisplayTile, 'vacant'>) {
    const r = Math.min((x1 - x0) / 2, job.gfTop - 0.35 - yS);
    if (r < 0.55) return;
    const m = (x0 + x1) / 2;
    fanlight(F, m, yS, r, new THREE.Color('#2e2925'), kind);
    const sc = stone.clone().lerp(job.wallCol, 0.35);
    ring(trimB, F, m, yS, r, r + 0.24, 0, 0.1, 0, Math.PI, 12, R('stone'), sc);
    box(trimB, F, m - 0.16, m + 0.16, yS + r - 0.05, yS + r + 0.32, 0, 0.16, R('stone'), sc.clone().multiplyScalar(1.05));
  }

  /** Double-sided blade sign (Steckschild) with lettering, perpendicular to the facade. */
  function bladeSign(F: Frame, s: number, y: number, text: string, setting: Setting, bg: THREE.Color, fg: THREE.Color, lit: boolean, width = 1.35, height = 0.5) {
    const o0 = 0.28;
    const o1 = o0 + width;
    const t = 0.045;
    box(lit ? lightboxB : trimB, F, s - t, s + t, y - height / 2, y + height / 2, o0, o1, R('plain'), bg);
    box(trimB, F, s - 0.02, s + 0.02, y + height / 2, y + height / 2 + 0.05, 0, o1 - 0.1, R('pole'), iron);
    box(trimB, F, s - 0.02, s + 0.02, y - height / 2, y + height / 2 + 0.05, 0, o0, R('pole'), iron);
    const [lx, , lz] = F.p(s - t, y, 0);
    const [rx, , rz] = F.p(s + t, y, o0 + o1);
    const target = lit ? litLetterB : letterB;
    const sideA = Frame.from(lx, lz, F.nx, F.nz);
    const sideB = Frame.from(rx, rz, -F.nx, -F.nz);
    const upright = height > width * 1.8;
    const lines = upright ? [...text.replace(/\s+/g, '').toLocaleUpperCase('de-AT')] : text.split('\n');
    const step = (height * 0.9) / lines.length;
    const set: Setting = { ...setting, track: 0, face: upright && setting.face === 'script' ? 'classic' : setting.face };
    // one type size for all lines
    const cap = lines.reduce((c, t) => {
      const m = measure(set.caps ? t.toLocaleUpperCase('de-AT') : t, set);
      return Math.min(c, ((width - 0.16) * m.cap) / (m.left + m.right), step * (lines.length > 1 ? 0.72 : 0.5));
    }, 0.4);
    const small = lines.length === 1 && cap < 0.13;
    lines.forEach((line, i) => {
      const yl = lines.length > 1 ? y + height * 0.45 - (i + 0.5) * step : y;
      for (const side of [sideA, sideB]) writeText(target, side, line, set, (o0 + o1) / 2, yl, 0.006, width - 0.14, small ? height * 0.8 : step, fg, small ? 0.2 : cap);
    });
  }

  function flagPole(F: Frame, s: number, y: number) {
    const len = 2.2;
    const rise = 0.9;
    const steps = 4;
    for (let k = 0; k < steps; k++) {
      const t0 = k / steps;
      const t1 = (k + 1) / steps;
      box(trimB, F, s - 0.03, s + 0.03, y + rise * t0, y + rise * t0 + 0.06, len * t0, len * t1, R('pole'), new THREE.Color('#d8d4cc'));
    }
  }

  const letters = createLetterAtlas(pendingText);
  for (const p of pendingText) {
    curBld = p.bld;
    curFoot = p.foot;
    // The atlas is ready only now. Recover this inscription's own rail.
    if (p.hinge) p.target.hang(...p.hinge);
    for (const { rect, x0, x1, y0, y1 } of letters.letters(p.text, p.setting)) face(p.target, p.F, p.s + x0 * p.size, p.s + x1 * p.size, p.y + y0 * p.size, p.y + y1 * p.size, p.o, rect, p.col);
  }

  const group = new THREE.Group();
  group.name = name;
  const add = (b: Batch, mat: THREE.Material, shadow = true) => {
    if (!b.corners.count) return;
    const m = new THREE.Mesh(b.geometry(), mat);
    m.castShadow = shadow;
    m.receiveShadow = true;
    group.add(m);
  };

  const trimMat = new THREE.MeshStandardMaterial({ map: trim.map, vertexColors: true, roughness: 0.32, metalness: 0.05 });
  mark(trimMat, 'G_TIMBER', 'G_PANES');
  const glassMat = roomMaterial();
  const letterMat = letterMaterial(letters.texture, '#5a4a30', 0.35);
  const litLetterMat = letterMaterial(letters.texture, '#fff2d0', 0.1);
  const lightboxMat = ownGlow(new THREE.MeshStandardMaterial({ map: trim.map, vertexColors: true, roughness: 0.6, emissive: new THREE.Color('#8f897c'), emissiveIntensity: 0 }));
  const signMat = new THREE.MeshStandardMaterial({
    map: icons.map,
    emissiveMap: icons.map,
    emissive: new THREE.Color('#b8b0a0'),
    emissiveIntensity: 0,
    vertexColors: true,
    roughness: 0.7,
    alphaTest: 0.5,
  });
  const awningMat = flapping(new THREE.MeshStandardMaterial({ map: trim.map, vertexColors: true, side: THREE.DoubleSide, roughness: 0.85 }));
  mark(awningMat, 'G_CLOTH');
  // These markers only place window lights in the grid. cityLamps removes
  // them before packing so they never draw a second pool on the pavement.
  const glowMat = new THREE.MeshBasicMaterial();

  add(trimB, trimMat);
  if (grilles.corners.count) {
    const bars = new THREE.Mesh(grilles.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.42, roughness: 0.59 }));
    bars.name = 'window-grilles';
    // Feed the same projected-area transfer as the other narrow ironwork.
    bars.userData.fine = 0.018;
    bars.castShadow = bars.receiveShadow = true;
    group.add(bars);
  }
  add(glassB, glassMat, false);
  add(letterB, letterMat, false);
  add(litLetterB, litLetterMat, false);
  add(lightboxB, lightboxMat);
  const clothLetters = letterMaterial(letters.texture, '#5a4a30', 0.35);
  mark(clothLetters, 'G_FLEX');
  mark(signMat, 'G_FLEX');
  // drawn together, else the moving cloth covers its lettering; smaller than a pixel from further away
  const still = group.children.length;
  add(signB, signMat);
  add(awnB, awningMat);
  add(awnLetterB, clothLetters, false);
  for (const m of group.children.slice(still)) m.userData.moves = 9;
  add(glowB, glowMat, false);
  for (const m of group.children) {
    if ((m as THREE.Mesh).material !== glowMat) continue;
    m.name = 'shop-glow';
  }

  extraEmissives.push(glassMat, litLetterMat, lightboxMat, signMat);
  extraEmissives.push(letterMat, clothLetters);
  return { group, stats };
}
