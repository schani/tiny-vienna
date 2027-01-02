import { stairwell } from './stairwell';
import type { StreetscapeData } from './streetscape';

type Clear = (x: number, z: number) => boolean;
type Furniture = (x: number, z: number, yaw: number) => void;

export function hash(x: number, z: number): number {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

/** A canopy picked out in the orthophoto above a stair opening cannot
 * have a parasol pole and seating on the street below it. */
export function streetUmbrellas(data: Pick<StreetscapeData, 'umbrellas' | 'pavilions'> & {
  stairwells?: Parameters<typeof stairwell>[0][];
}) {
  const plans = (data.stairwells ?? []).map(s => ({
    ...stairwell(s, data.pavilions), x: s.x, z: s.z, u: Math.sin(s.r), v: Math.cos(s.r),
  }));
  return (data.umbrellas ?? []).filter(({ x, z, on }) => !on && !plans.some(({ x: px, z: pz, u, v, len, w }) => {
    const a = (x - px) * u + (z - pz) * v, o = (x - px) * v - (z - pz) * u;
    return a >= -.75 && a <= len + .8 && Math.abs(o) <= w / 2;
  }));
}

/** Measured umbrellas replace the old estimated café polygons marked seen. */
export function underUmbrella(
  { x, z, r, w, d }: NonNullable<StreetscapeData['umbrellas']>[number],
  isClear: Clear,
  table: Furniture,
  chair: Furniture,
): void {
  const c = Math.cos(r),
    s = Math.sin(r);
  const [nx, nz] = [Math.max(1, Math.floor(w / 1.9)), Math.max(1, Math.floor(d / 1.9))];
  for (let a = 0; a < nx; a++)
    for (let b = 0; b < nz; b++) {
      const [lx, lz] = [
        ((a + 0.5) / nx - 0.5) * w + (nx === 1 && nz === 1 ? 0.5 : nx % 2 ? 0.45 : 0),
        ((b + 0.5) / nz - 0.5) * d + (nz % 2 && nx % 2 && nx * nz > 1 ? 0.45 : 0),
      ];
      const [tx, tz] = [x + lx * c + lz * s, z - lx * s + lz * c];
      if (!isClear(tx, tz)) continue;
      const turn = r + (hash(tx, tz) - 0.5) * 0.3;
      table(tx, tz, turn);
      for (const side of [-1, 1]) {
        const [hx, hz] = [tx + side * 0.62 * Math.cos(turn), tz - side * 0.62 * Math.sin(turn)];
        chair(hx, hz, turn + (side > 0 ? -Math.PI / 2 : Math.PI / 2) + (hash(hx, hz) - 0.5) * 0.4);
      }
    }
}

export function roundTable(x: number, z: number, r: number, chair: Furniture): void {
  for (let i = 0; i < 4; i++) {
    if (hash(x + i, z) < 0.2) continue;
    const a = r + (i * Math.PI) / 2 + (hash(z, x + i) - 0.5) * 0.3;
    const [hx, hz] = [x + Math.cos(a) * 0.72, z - Math.sin(a) * 0.72];
    chair(hx, hz, a - Math.PI / 2);
  }
}

/** cafés whose house front has an awning over the tables (geometry/fronts): their umbrellas would stick through the cloth */
const UNDER_AWNING = new Set(['Chamäleon', 'All Reis', 'Trattoria Salieri', 'Da Gennaro', 'Eissalon Tuchlauben']);

/** Lay out the furniture once per umbrella bay. Gaps between bays are public ground. */
export function gardenTables(
  g: StreetscapeData['schanigarten'][number],
  isClear: Clear,
  table: Furniture,
  chair: Furniture,
  shade: (x: number, z: number, w: number, d: number, furled: boolean) => void,
): void {
  const c = Math.cos(g.r),
    s = Math.sin(g.r);
  const W = (lx: number, lz: number): [number, number] => [g.x + lx * c + lz * s, g.z - lx * s + lz * c];
  const uc = Math.max(1, g.uc),
    ur = Math.max(1, g.ur);
  const cw = g.w / uc,
    cd = g.d / ur;
  const furl = g.k === 'glass' && !!g.furl;
  const umb = !!g.col && !furl && !UNDER_AWNING.has(g.n);
  for (let i = 0; i < uc; i++) {
    for (let j = 0; j < ur; j++) {
      const lx = -g.w / 2 + cw * (i + 0.5);
      const lz = -g.d / 2 + cd * (j + 0.5);
      const [cx, cz] = W(lx, lz);
      if (!isClear(cx, cz)) continue;
      if (furl || umb) shade(cx, cz, cw, cd, furl);
      // tables in the cell: one per ~2.2 m along, one per ~2.4 m across
      const nx = Math.max(1, Math.floor(cw / 2.1));
      const nz = Math.max(1, Math.floor(cd / 2.3));
      for (let a = 0; a < nx; a++) {
        for (let b = 0; b < nz; b++) {
          const tlx = lx - cw / 2 + (cw / nx) * (a + 0.5) + (umb && nx === 1 && nz === 1 ? 0.55 : 0);
          const tlz = lz - cd / 2 + (cd / nz) * (b + 0.5);
          const [tx, tz] = W(tlx, tlz);
          if (!isClear(tx, tz)) continue;
          table(tx, tz, g.r);
          for (const side of [-1, 1]) {
            const [hx, hz] = W(tlx + side * 0.62, tlz);
            chair(hx, hz, g.r + (side > 0 ? -Math.PI / 2 : Math.PI / 2) + (hash(hx, hz) - 0.5) * 0.4);
          }
        }
      }
    }
  }
}

/** The radius in the survey places the counter in front of the building. */
export function kioskExtras(kiosks: StreetscapeData['kiosks'], isClear: Clear, counter: Furniture, table: Furniture): void {
  // drawn in stands.ts
  const OWN_COUNTER = new Set(['Original Wiener Leverkas', 'Aras', 'Wiener Würstelstand']);
  for (const [x, z, yaw, r, name] of kiosks) {
    if (name === 'Bitzinger') continue; // heroes/iconicBuildings.ts
    const fx0 = x + Math.sin(yaw) * (r + 0.2),
      fz0 = z + Math.cos(yaw) * (r + 0.2);
    if (!OWN_COUNTER.has(name)) counter(fx0, fz0, yaw);
    for (const side of [-1, 1]) {
      const tx = fx0 + Math.sin(yaw) * 1.6 + Math.cos(yaw) * side * 1.4;
      const tz = fz0 + Math.cos(yaw) * 1.6 - Math.sin(yaw) * side * 1.4;
      if (isClear(tx, tz)) table(tx, tz, yaw);
    }
  }
}
