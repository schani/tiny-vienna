import * as THREE from 'three';
import earcut from 'earcut';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Mat, type V3 } from '../heroes/iconicKit';
import { foyer, STAIR, stairs, TOWER, tower } from './juridicum/ground';
import { across, BLUE, CONCRETE, DARK, DECK, LOWER, OFF, rounded, rows, skin, SOFFIT, TERRACE, tie, TIE, TOP, tube } from './juridicum/skin';
import { PU, PV, top } from './juridicum/top';
import { backs } from '../heroes/backs';
import { clearStamps } from './palais-ephrussi/kit';

/**
 * Juridicum, Schottenbastei 10–16 (Ernst Hiesmayr). Outline of the hung box, terrace, plant floor and towers: Vienna's building model and laser
 * surface; trusses, rails and roof: orthophoto of 2025 (data.wien.gv.at). Fronts: "Wien 01 Juridicum a" and "b", "Juridicum Sept2007",
 * "Juridicum Wien abends", "Juridicum-2025-1" and "-2" and "Universität Wien Rechtswissenschaftliche Fakultät Fassade 01" to "07" on Wikimedia
 * Commons. The heights of the storeys were read in "b" with a camera fitted to the plan. Own frame: x along the house to the north-east, z across to the
 * south-east, both from its middle.
 */
const [AT, TURN]: [Pt2, number] = [[-366.389, -875.024], 0.634031];
/** half length and half width of the box, radius of its corners */
const [HU, HV, R] = [38.7, 16.58, 2.7];
/** ties on the long sides stand 6.6 m apart, those on the short sides follow the towers */
const LONG = Array.from({ length: 11 }, (_, i) => (i - 5) * 6.6);
const SHORT = [-9.7, -4.1, 4.1, 9.7];

const mirror = (o: Pt2[], su: number, sv: number): Pt2[] => { const q = o.map(([u, v]): Pt2 => [u * su, v * sv]); return su * sv < 0 ? q.reverse() : q; };
/** flat ceiling of any outline with a grid of long metal panels */
function ceiling(p: Part, ring: Pt2[], y: number): void {
  const m: Mat = '#d2d6d7';
  const t = earcut(ring.flat());
  for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [t[i], t[i + 1], t[i + 2]].map((k): V3 => [ring[k][0], y, ring[k][1]]); if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0) p.tri(m, a, c, b); else p.tri(m, a, b, c); }
  const h = y - 0.006;
  for (let v = -15.84; v < 16.5; v += 0.72) for (const [a, b] of across(ring, v, 0)) p.detail(0.05, () => p.quad('#5d6468', [a, h, v - 0.013], [b, h, v - 0.013], [b, h, v + 0.013], [a, h, v + 0.013]));
  for (let u = -37.4; u < 38; u += 2.2) for (const [a, b] of across(ring, u, 1)) p.detail(0.05, () => p.quad('#4e5559', [u - 0.016, h, b], [u - 0.016, h, a], [u + 0.016, h, a], [u + 0.016, h, b]));
}

export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  const box = rows(SOFFIT, TOP);
  const low = rows(LOWER, SOFFIT);
  const opens = (i: number): boolean => i % 4 === 1;

  // ---- hung box: flat stretches between the ties, corners pane by pane
  const flat = (a: Pt2, b: Pt2, at: number[], n: number[]): void => p.on(a, b, (q, l) => {
    const cuts = [0, ...at, l];
    cuts.slice(0, -1).forEach((x, i) => { const o = new Part(); skin(o, cuts[i + 1] - x, n[i], box, opens, i === 0 || i === cuts.length - 2 ? 0.12 : 0.02, true); q.add(o, x, 0, 0); });
  });
  const long = LONG.map((u) => u + HU - R);
  const short = SHORT.map((v) => v + HV - R);
  const [nl, ns] = [[5, ...Array(10).fill(11), 5], [7, 9, 14, 9, 7]];
  flat([-HU + R, HV], [HU - R, HV], long, nl);
  flat([HU - R, -HV], [-HU + R, -HV], long, nl);
  flat([HU, HV - R], [HU, -HV + R], short, ns);
  flat([-HU, -HV + R], [-HU, HV - R], short, ns);
  const ring = rounded([[-HU, HV, R], [HU, HV, R], [HU, -HV, R], [-HU, -HV, R]], true, 0.606);
  ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1) p.on(a, b, (q, l) => { skin(q, l, 1, box, () => i % 8 === 2 || i % 8 === 5, 0.3, false); q.box(BLUE, -0.028, 0.028, SOFFIT, TOP, -0.02, 0.055); q.box(BLUE, l - 0.028, l + 0.028, SOFFIT, TOP, -0.02, 0.055); }); });
  // dark edge at the foot, coping on top
  const loop = [...ring, ring[0]];
  p.run(loop, [[-0.05, SOFFIT - 0.02], [0.07, SOFFIT - 0.02], [0.09, SOFFIT + 0.05], [0.04, SOFFIT + 0.1]], DARK);
  p.run(loop, [[0.05, TOP - 0.04], [0.1, TOP], [0.1, TOP + 0.08], [-0.36, TOP + 0.1], [-0.36, TERRACE - 0.05]], 'metal#767b92');

  // ---- two storeys that hang lower between the towers, and the foyer below
  const flank = (v: number, u: number, inner: number, r: number): Pt2[] => rounded([[-TOWER.u0, TOWER.v0, 0], [-inner, TOWER.v0, 0.5], [-u, v, r], [u, v, r], [inner, TOWER.v0, 0.5], [TOWER.u0, TOWER.v0, 0]], false, 0.606);
  const upper = flank(HV, 16.86, 23.5, 4.2);
  const under = flank(14.88, 16.7, 22.3, 3.8);
  for (const s of [1, -1]) {
    const side = s > 0 ? upper : upper.map(([u, v]): Pt2 => [-u, -v]);
    side.slice(0, -1).forEach((a, i) => p.on(a, side[i + 1], (q, l) => {
      if (l > 20) {
        // the long front keeps the panes of the box above it
        const at = [-13.2, -6.6, 0, 6.6, 13.2].map((u) => u + l / 2);
        const cuts = [0, ...at, l];
        cuts.slice(0, -1).forEach((x, k) => { const o = new Part(); const w = cuts[k + 1] - x; skin(o, w, Math.max(1, Math.round(w / 0.6)), low, opens, 0.02); q.add(o, x, 0, 0); });
      } else skin(q, l, Math.max(1, Math.round(l / 0.6)), low, (k) => (l > 1.2 ? k % 4 === 1 : i % 4 === 1), 0, true);
    }));
    p.run(side, [[-0.04, LOWER - 0.02], [0.06, LOWER - 0.02], [0.08, LOWER + 0.05], [0.03, LOWER + 0.1]], DARK);
    foyer(p, s > 0 ? under : under.map(([u, v]): Pt2 => [-u, -v]), 0.55);
    // ceiling between the two glass walls
    const inner = (o: Pt2[]): Pt2[] => o.slice(1, -1);
    ceiling(p, [...inner(upper), ...[...inner(under)].reverse()].map(([u, v]): Pt2 => [u * s, v * s]), LOWER);
  }

  // ---- towers, stairs and the ceiling round them
  for (const su of [-1, 1]) for (const sv of [-1, 1]) tower(p, su, sv, sv < 0);
  const k = upper.findIndex(([u]) => u > 0);
  const half = upper.slice(k);
  const stair = rounded([[TOWER.u1, TOWER.v0, 0], [STAIR, TOWER.v0, 1.05], [STAIR, -TOWER.v0, 1.05], [TOWER.u1, -TOWER.v0, 0]], false, 0.42);
  const corner = ring.filter(([u, v]) => u > 20 && v > 0);
  const east: Pt2[] = [...corner, ...corner.map(([u, v]): Pt2 => [u, -v]).reverse(), ...half.map(([u, v]): Pt2 => [u, -v]), ...stair.slice().reverse(), ...half.slice().reverse()];
  for (const s of [1, -1]) ceiling(p, mirror(east, s, s), SOFFIT);
  p.on([TOWER.u1, TOWER.v0], [TOWER.u1, -TOWER.v0], (q, l) => { const o = new Part(); stairs(o, 0.2); q.add(o, l / 2, 0, 0); });
  // the street is a metre higher at the Schottenbastei
  p.on([-TOWER.u1, -TOWER.v0], [-TOWER.u1, TOWER.v0], (q, l) => { const o = new Part(); stairs(o, 1.2); q.add(o, l / 2, 0, 0); q.box(`ashlar${CONCRETE}`, 0.02, l - 0.02, 0, 1.2, 0, STAIR - TOWER.u1 - 0.12); });
  // name on the tower by the Helferstorferstrasse
  p.on([TOWER.u1, TOWER.v1], [TOWER.u1, TOWER.v0], (q, l) => q.text('#6b604c', 'JURIDICUM UNIVERSITÄT WIEN', l * 0.52, 2.35, 0.14, 0, 0.012));
  // wall and hand rails of the steps beside it
  p.box(`ashlar${CONCRETE}`, 19.6, 24.4, 0, 1.15, 10.6, 10.85, true);
  for (const z of [10.7, 12.0]) tube(p, 'metal#6d7478', [[25.2, 0.2, z], [25.2, 1.15, z], [27.6, 1.15, z], [27.6, 0.2, z]], 0.025);

  // ---- ties and the trusses they hang from
  const climb = DECK - 0.3;
  for (const s of [1, -1]) {
    const [a, b]: Pt2[] = s > 0 ? [[-HU, HV], [HU, HV]] : [[HU, -HV], [-HU, -HV]];
    p.on(a, b, (q, l) => {
      for (const u of LONG) {
        tie(q, l / 2 + u, (Math.abs(u) < 15 ? LOWER : SOFFIT) + 0.25, HV - PV - 0.3, climb);
        const x = l / 2 + u;
        // post from the terrace and braces against the wind
        const y = (z: number): number => TOP + 0.79 + ((OFF - 0.26 - z) * (climb - TOP - 0.79)) / (HV - PV - 0.3 + OFF - 0.26);
        q.limb(TIE, [x, TERRACE, -3.6], [x, y(-3.6), -3.6], 0.09, 0.09, 8);
        for (const e of [-1, 1]) q.limb(TIE, [x + e * 1.35, TERRACE, -3.6], [x, y(-0.9), -0.9], 0.055, 0.055, 6);
      }
    });
  }
  for (const s of [1, -1]) p.on(s > 0 ? [HU, HV] : [-HU, -HV], s > 0 ? [HU, -HV] : [-HU, HV], (q, l) => {
    for (const v of SHORT) tie(q, l / 2 + v, SOFFIT + 0.25, Math.abs(v) < 5 ? 2.6 : HU - PU - 0.3, Math.abs(v) < 5 ? TERRACE + 4.6 : climb);
  });
  for (const su of [-1, 1]) for (const sv of [-1, 1]) {
    // corner tie, set diagonally on the round of the glass
    const e = R * (1 - Math.SQRT1_2);
    const [x, z] = [su * (HU - e), sv * (HV - e)];
    const o = new Part();
    tie(o, 0, SOFFIT + 0.25, Math.hypot(HU - e - PU, HV - e - PV) - 0.4, climb, 'c');
    p.add(o, x, 0, z, Math.atan2(su, sv));
  }

  // ---- terrace behind the glass edge with the two rails of the window cleaners' cradle
  p.volume(ring.map(([u, v]): Pt2 => [u * (1 - 0.3 / HU), v * (1 - 0.3 / HV)]), TERRACE - 0.3, TERRACE, 'rub#8e8a82', null, [[[-PU, -PV], [-PU, PV], [PU, PV], [PU, -PV]]]);
  for (const [u, v, r] of [[37.4, 15.15, 1.5], [35.2, 12.85, 1.1]]) {
    const o = rounded([[-u, v, r], [u, v, r], [u, -v, r], [-u, -v, r]], true, 0.4);
    o.forEach((a, i) => { const b = o[(i + 1) % o.length]; p.limb('metal#a9c0bb', [a[0], TERRACE + 1.0, a[1]], [b[0], TERRACE + 1.0, b[1]], 0.075, 0.075, 8); });
    for (let i = -11; i <= 11; i++) for (const s of [-1, 1]) if (Math.abs(i * 3.3) < u - r) p.limb('metal#9aa6a4', [i * 3.3, TERRACE, s * v], [i * 3.3, TERRACE + 1, s * v], 0.04, 0.04, 6);
    for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) p.limb('metal#9aa6a4', [s * u, TERRACE, i * 3.4], [s * u, TERRACE + 1, i * 3.4], 0.04, 0.04, 6);
  }
  // the cradle itself, parked on the side to the Hohenstaufengasse as in the photo from the air
  p.box('#c9cdca', 27.8, 29.2, TERRACE + 0.5, TERRACE + 1.9, 13.2, 14.8, true);
  p.limb('metal#d6d9d6', [28.5, TERRACE + 1.9, 14.4], [28.5, TERRACE + 2.6, 10.6], 0.12, 0.09, 8);
  top(p);

  const house = new Part();
  house.add(p, AT[0], 0, AT[1], TURN);
  const group = new THREE.Group();
  group.name = 'juridicum';
  group.add(...backs(meshes(house, data, 'context-1590'), 1));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
