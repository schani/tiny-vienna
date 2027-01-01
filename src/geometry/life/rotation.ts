import { cloth, citizensReady, guise } from './citizens';
import type { Walker } from './walker';
import { fabrics, type Season } from './wardrobe';

interface Wearer {
  w: Walker;
  who: number;
  mode: string;
  role: string;
  party: unknown;
}

function difference(a: number, b: number): number {
  return ((a >> 16) - (b >> 16)) ** 2 + (((a >> 8) & 255) - ((b >> 8) & 255)) ** 2 + ((a & 255) - (b & 255)) ** 2;
}

// A run of dark coats can leave no straight path to a second swatch.
// Try a warmer or cooler version of the same fabric before switching it.
function shades(c: number): number[] {
  const variants = [c];
  for (const shift of [0, 8, 16]) for (const change of [-90, -68, -42, 42, 68, 90]) {
    const channel = ((c >> shift) & 255) + change;
    if (channel >= 20 && channel <= 242) variants.push(c + (change << shift));
  }
  return variants;
}

interface Outfit {
  w: Walker;
  who: number;
  dye: number;
  top: number;
  bottom: number;
  next?: Outfit;
}

function mix(a: number, b: number, t: number): number {
  const channel = (shift: number) => Math.round(((a >> shift) & 255) * (1 - t) + ((b >> shift) & 255) * t);
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
}

/** Each block starts at a different point in the rotation. Reserve outfits
 * across block boundaries, including a margin for people walking towards us.
 * The scan never changes in motion. If paths converge, first try a different
 * shade of trousers, easing the dye over 1.2 seconds before they meet. */
export function rotate<T extends Wearer>(agents: T[], season: Season, dress: (a: T) => void) {
  if (!citizensReady()) return () => {};
  const { tops, bottoms, extra, washes } = fabrics(season);
  // In the densest groups a single coat can have dozens of neighbours.
  // Fill gaps between swatches with intermediate fabrics, keeping the
  // shades inside the photographed range.
  const full = tops.concat(extra);
  const blends = [...full, 0x822644, 0x954920, 0x256171, 0xb54c31, 0x357b5e, 0x3354a1, 0x986482, 0xe2b55b, 0xc8cb94];
  const denim = [...washes, 0x242644, 0x2c4b82, 0x828b58, 0xbf8c65, 0x782e45, 0x7b5140, 0xe6debd, 0x5388bb, 0x327168];
  for (const palette of [blends, denim]) {
    const size = palette.length;
    for (let i = 0; i < size; i++) for (let j = 0; j < i; j++) {
      const c = mix(palette[i], palette[j], .5);
      if (!palette.some(a => difference(c, a) < 34 ** 2)) palette.push(c);
    }
  }
  const blocks = new Map<number, number>(), worn = new Map<number, Outfit>();
  const fixed: Outfit[] = [], moving: Outfit[] = [], near: Outfit[] = [];
  const changing = new Map<Outfit, { top: number; bottom: number; start: number }>();
  const side = 21, cell = 24;
  const keyOf = ({ w, who }: Outfit) => who * 10000000 + Math.floor(w.x / cell) * 1000 + Math.floor(w.z / cell);
  const insert = (o: Outfit) => {
    const key = keyOf(o);
    o.next = worn.get(key);
    worn.set(key, o);
  };
  const reserve = (o: Outfit, initial: boolean, n: number, now: number) => {
    const { w, dye } = o;
    const key = keyOf(o);
    near.length = 0;
    let match = false;
    for (let x = key - 1000; x <= key + 1000; x += 1000)
      for (let z = x - 1; z <= x + 1; z++)
        for (let p = worn.get(z); p; p = p.next) {
          if (p === o || (w.x - p.w.x) ** 2 + (w.z - p.w.z) ** 2 > side * side) continue;
          near.push(p);
          if (difference(o.top, p.top) + .6 * difference(o.bottom, p.bottom) < 62 ** 2) match = true;
        }
    if (dye && (match || initial)) {
      let best = Infinity, top = o.top, bottom = o.bottom;
      const options = initial ? [[tops, bottoms], [full, washes], [blends, denim]]
        : [[tops, bottoms], [shades(o.top), shades(o.bottom)], [full, washes]];
      for (const [shirts, trousers] of options) {
        const nt = dye & 1 ? shirts.length : 1, nb = dye & 2 ? trousers.length : 1;
        for (let k = 0; k < nt * nb; k++) {
          const t = dye & 1 ? shirts[(n + k) % nt] : o.top;
          const b = dye & 2 ? trousers[(n + k % nt + Math.floor(k / nt)) % nb] : o.bottom;
          const cost = initial ? k : difference(t, o.top) * 3 + difference(b, o.bottom);
          if (cost >= best) continue;
          if (near.some(p => difference(t, p.top) + .6 * difference(b, p.bottom) < 66 ** 2)) continue;
          if (!initial && near.some(p => {
            if ((w.x - p.w.x) ** 2 + (w.z - p.w.z) ** 2 > 19.5 ** 2) return false;
            // If already alike (e.g. a pair just emerged from an arcade),
            // the old colour cannot also be a veto on the way out.
            const here = w.slot * 8, there = p.w.slot * 8;
            const current = w.mesh.look, other = p.w.mesh.look;
            if (difference(current[here] & 0xffffff, other[there] & 0xffffff)
                + .6 * difference(current[here + 1] & 0xffffff, other[there + 1] & 0xffffff) < 60 ** 2) return false;
            const from = changing.get(p);
            for (let j = 1; j <= 20; j++) {
              const f = j / 20, u = from ? Math.min(1, (now - from.start) / 1.2 + f) : 1;
              const a = from ? mix(from.top, p.top, u) : p.top;
              const c = from ? mix(from.bottom, p.bottom, u) : p.bottom;
              if (difference(mix(current[here], t, f), a) + .6 * difference(mix(current[here + 1], b, f), c) < 63 ** 2) return true;
            }
            return false;
          })) continue;
          best = cost;
          top = t;
          bottom = b;
          if (initial) break;
        }
        if (best < Infinity) break;
      }
      if (initial) w.mesh.tint(w.slot, top, bottom, dye);
      else if (top !== o.top || bottom !== o.bottom) {
        const i = w.slot * 8;
        changing.set(o, { top: w.mesh.look[i] & 0xffffff, bottom: w.mesh.look[i + 1] & 0xffffff, start: now });
      }
      o.top = top;
      o.bottom = bottom;
    }
    if (initial) insert(o);
  };

  // Try the next person in the local rotation when this face is already
  // just beside us. A fixed print has no other dye, so give it more room.
  const recent = new Map<number, Walker[]>();
  for (const a of agents) {
    const { w } = a, { mesh, slot } = w, at = slot * 8;
    const block = Math.floor(w.x / 15) * 1000 + Math.floor(w.z / 15);
    const n = blocks.get(block) ?? (Math.imul(block, 2654435761) >>> 16);
    blocks.set(block, n + 1);
    const uniform = a.role === 'driver' || a.role === 'mozart';
    let best = -1, choice = a.who;
    for (let k = 0; k < 16; k++) {
      const r = a.party && !k ? a.who : ((n + k) * .61803398875) % 1;
      const g = guise(w.kind, r, uniform || a.role === 'elegant', a.role === 'mozart', !!a.party);
      if (!g) break;
      const dye = uniform ? 0 : cloth(g.who);
      if (a.mode !== 'stand' && !uniform && !(dye & 1)) continue;
      let nearest = Infinity;
      const key = block + g.who * 10000000;
      for (let x = key - 1000; x <= key + 1000; x += 1000)
        for (let z = x - 1; z <= x + 1; z++) {
          const list = recent.get(z);
          if (list) for (const p of list) nearest = Math.min(nearest, (p.x - w.x) ** 2 + (p.z - w.z) ** 2);
        }
      const room = nearest / (dye === 3 ? 7 ** 2 : 15 ** 2);
      if (room > best) {
        choice = r;
        best = room;
        if (room >= 1) break;
      }
    }
    a.who = choice;
    dress(a);
    const who = mesh.look[at + 2] >>> 24;
    if (!who) continue;
    const key = block + who * 10000000;
    if (!recent.has(key)) recent.set(key, []);
    recent.get(key)!.push(w);
    const dye = uniform ? 0 : cloth(who);
    const o = { w, who, dye, top: mesh.look[at] & 0xffffff, bottom: mesh.look[at + 1] & 0xffffff };
    (dye ? moving : fixed).push(o);
  }
  const all = fixed.concat(moving);
  // Spread the search across frames. The spare 3 m in each cell covers
  // motion since the last rebuild of the neighbourhood index.
  let last = -1, cursor = 0;
  return (now: number) => {
    if (last < 0) {
      for (let i = 0; i < all.length; i++) reserve(all[i], true, i, now);
      last = now;
    }
    const end = Math.min(all.length, Math.floor(all.length * (now - last) / .65));
    for (; cursor < end; cursor++) reserve(all[cursor], false, cursor, now);
    if (cursor === all.length) {
      worn.clear();
      for (const o of all) insert(o);
      cursor = 0;
      last = now;
    }
    for (const [o, from] of changing) {
      const t = Math.min(1, (now - from.start) / 1.2);
      o.w.mesh.tint(o.w.slot, mix(from.top, o.top, t), mix(from.bottom, o.bottom, t), o.dye);
      if (t === 1) changing.delete(o);
    }
  };
}
