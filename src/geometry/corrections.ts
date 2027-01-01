import * as THREE from 'three';
import type { BuildingRecord, CityData, Pt2 } from '../types';
import basins from './scenes/basins.json';
import { contextId } from './context';
import type { RoadsDetail } from './streets';
import { hasNarrowSlot, type OutlineEdge, ringArea, RoofMaterial, roofKeys, type Roofs } from './roofModel';
import { isStand, STAND_HEIGHT } from './stands';

/** What photographs show differently from the building records: read by the houses, the card and the highlight. */
const CORRECTIONS: Record<string, Partial<Pick<BuildingRecord, 'roofColor' | 'wallColor' | 'h'>>> = {
  // Hofburg wings, against innere-stadt-ortho.jpg, hofburg_michaeler.jpg, hofburg_josefsplatz.jpg, hofburg_alt.jpg and palmenhaus.jpg
  // Reichskanzleitrakt
  w1108356918: { roofColor: '#a8523c', wallColor: '#f2e9d6' },
  w1108356919: { roofColor: '#574339', wallColor: '#ebe7db' },
  // Amalienburg
  r3898173: { roofColor: '#6f5b4e', wallColor: '#e6e3dc' },
  // Redoutensaaltrakt & Stallburg (hofburg_josefsplatz.jpg right & innere-stadt-ortho.jpg: warm reddish-brown terracotta!)
  w293340845: { roofColor: '#a24e38', wallColor: '#f4ede0' },
  r1360517: { roofColor: '#a8543d', wallColor: '#f2ead8' },
  // Schweizertrakt (innere-stadt-ortho.jpg: warm terracotta courtyard wing roofs!)
  w293340846: { roofColor: '#a4503a', wallColor: '#f1e8d6' },
  w293340853: { roofColor: '#a4503a', wallColor: '#f1e8d6' },
  // Augustinertrakt / rear wing behind Palmenhaus (palmenhaus.jpg background: pale cream facade + patinated grey-green roof!)
  w293340834: { roofColor: '#69877c', wallColor: '#f2eadc' },
  w293340860: { roofColor: '#69877c', wallColor: '#f2eadc' },
  // Leopoldinischer Trakt
  w1105055550: { roofColor: '#6f5b4e', wallColor: '#ece4c6' },
  // Neue Burg, corps de logis: parapet
  r4523037: { h: 31 },
  // Park Hyatt, Am Hof 2: its slopes are COPPER, below
  w1435247368: { roofColor: '#7fa698' },
  // Tuchlauben 8 (commons: Schönbrunnerhaus Tuchlaubenseite.jpg): red tiles between edges of copper
  r1362149: { roofColor: '#a0543f' },
};

/**
 * Tops (and undersides) of small footprints where the roof model has the level of the houses around them, or none. From the
 * city's block model (scripts/ogd/FMZKBKMOGD.json) and the laser survey, checked against the 2025 orthophoto: mostly roofed
 * courtyards and light wells inside a block.
 */
const MEASURED: Record<string, { h: number; minH?: number; roofH?: number; glass?: boolean }> = {
  // glass roof over the yard of the Reichskanzleitrakt
  [contextId(39)]: { h: 6.2, glass: true },
  [contextId(54)]: { h: 10 },
  [contextId(75)]: { h: 3.4 },
  [contextId(78)]: { h: 3 },
  [contextId(107)]: { h: 8.6 },
  [contextId(108)]: { h: 4.4 },
  [contextId(121)]: { h: 4.4 },
  [contextId(126)]: { h: 16.5 },
  [contextId(163)]: { h: 9.5 },
  [contextId(250)]: { h: 13.5 },
  [contextId(347)]: { h: 6 },
  [contextId(371)]: { h: 28.9 },
  [contextId(426)]: { h: 7 },
  [contextId(430)]: { h: 7 },
  [contextId(441)]: { h: 9 },
  [contextId(637)]: { h: 10.2 },
  [contextId(650)]: { h: 8.6 },
  [contextId(673)]: { h: 24.3 },
  [contextId(681)]: { h: 24 },
  [contextId(691)]: { h: 21.7 },
  // the wing that stood here in the laser survey is gone
  [contextId(745)]: { h: 2.6 },
  [contextId(750)]: { h: 4.5 },
  [contextId(888)]: { h: 6 },
  [contextId(893)]: { h: 4 },
  // low additions that the model gives the neighbour's roof
  [contextId(383)]: { h: 8.8 },
  [contextId(1051)]: { h: 5.3 },
  [contextId(1282)]: { h: 5.1 },
  [contextId(1738)]: { h: 7.8 },
  [contextId(2065)]: { h: 7.4 },
  [contextId(2169)]: { h: 7.4 },
  w1341301686: { h: 5 },
  w185905036: { h: 4.7 },
  // shops of one storey against the Augustinian church's long side
  w1068143217: { h: 5.2 },
  // glass roofs over a passage and over Mahlerstraße
  w250748307: { h: 25.6, minH: 25.1, glass: true },
  w351265514: { h: 6.3, minH: 5.8, glass: true },
  // glass bridges
  w126710457: { h: 19.1, minH: 11.6, roofH: 0 },
  w1167790755: { h: 6.8, minH: 3.4 },
  // Amalienburg: ridge and eaves
  r3898173: { h: 28.3, roofH: 8.3 },
};

/** the photo shows most of them in the shade */
const GLASS = '#93a5a4';

/** Planted beds on Neuer Markt, in the data as buildings. */
const BEDS = ['w1140381273', 'w1140381274'];
/** Nothing stands here: a ramp in the paving and two open courtyards that the data fills. */
const OPEN = new Set([...BEDS, 'w1008175560', contextId(72), contextId(382)]);

export const isOpen = (b: { id: string }): boolean => OPEN.has(b.id);

/** One level roof at the measured height, in place of the model's. Before the records take their heights from the model. */
/** Eight walls have a slot under a metre wide right down between two high parts, through which one saw the sky: an error of the roof model. */
function closeSlots(ring: Pt2[], outline: OutlineEdge[] | undefined): void {
  outline?.forEach((edge, k) => {
    const [p, q] = [ring[k], ring[(k + 1) % ring.length]];
    if (!p || !q) return;
    const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
    edge.spans.forEach((s, j) => {
      const [before, after] = [edge.spans[j - 1], edge.spans[j + 1]], top = Math.max(s.ya, s.yb) + 3;
      if (before && after && (s.b - s.a) * long < 0.9 && before.yb > top && after.ya > top) [s.ya, s.yb] = [before.yb, after.ya];
    });
  });
}

/** Eaves that run straight on over a portal although the outline steps out there: roof surfaces up to 0.6 m (or the number given) outside the line from one point to the other end on it. */
const STRAIGHT_EAVES: Record<string, [Pt2, Pt2, number?]> = {
  // Palais Collalto towards Schulhof (pmx:bffafcb6-0b8a-4b39-8d03-33a8309b5f6a)
  'context-588': [[-96.3, -558.34], [-65.09, -554.12]],
  // Palais Pergen, Wollzeile 7: only the portal steps out (commons: Wollzeile7.JPG)
  'w109127531': [[341.99, -335.6], [357.71, -324.33], 0.9],
  // Wollzeile 13: only the balcony and its columns step out (commons: Wien 01 Wollzeile 13 a.jpg)
  'r1550007': [[402.72, -294.58], [422.72, -282.61], 0.9],
};
/** Awnings and slivers in the block model that would float over the pavement: roof surfaces around these places are left out. */
export const LOOSE: Record<string, Pt2[]> = {
  // old main post, Fleischmarkt 19: the café's awning, which its front draws itself, and a sliver before the north corner
  'context-2692': [[597.97, -480.6], [627.62, -549.1]],
};
function straighten([a, b, most = 0.6]: [Pt2, Pt2, number?], rings: Pt2[][]): void {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]), [ux, uz] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
  for (const ring of rings) ring.forEach(([x, z], i) => {
    const t = (x - a[0]) * ux + (z - a[1]) * uz, out = (z - a[1]) * ux - (x - a[0]) * uz;
    if (t > 0 && t < long && out > 0 && out < most) ring[i] = [x + uz * out, z - ux * out];
  });
}

/** a small surface with its corners' middle within half a metre of the place */
export const isLoose = (ring: Pt2[], [x, z]: Pt2): boolean => ring.length < 6 && Math.hypot(ring.reduce((a, p) => a + p[0], 0) / ring.length - x, ring.reduce((a, p) => a + p[1], 0) / ring.length - z) < 0.5;

export function levelRoofs(records: BuildingRecord[], roofs: Roofs | null): void {
  const keys = roofKeys(records);
  records.forEach((b, i) => {
    const line = STRAIGHT_EAVES[b.id], model = line && roofs?.models.get(keys[i]);
    if (!model) return;
    for (const f of model.faces) if (f.rings.every((r) => r !== b.outer)) straighten(line, f.rings);
    roofs!.models.set(keys[i], model);
  });
  records.forEach((b, i) => {
    const places = LOOSE[b.id], model = places && roofs?.models.get(keys[i]);
    if (model) roofs!.models.set(keys[i], { ...model, faces: model.faces.filter((f) => !places.some((p) => isLoose(f.rings[0], p))) });
  });
  records.forEach((b, i) => {
    if (!hasNarrowSlot(roofs, keys[i], b.outer)) return;
    const model = roofs!.models.get(keys[i]);
    if (!model) return;
    closeSlots(b.outer, model.outline[0]);
    roofs!.models.set(keys[i], model);
  });
  records.forEach((b, i) => {
    const m = MEASURED[b.id];
    if (!m) return;
    b.h = m.h;
    b.minH = m.minH ?? b.minH;
    b.roofH = m.roofH ?? b.roofH;
    const model = roofs?.models.get(keys[i]);
    if (!model?.faces.length) return;
    const { material, color } = model.faces.reduce((a, f) => (ringArea(f.rings[0]) > ringArea(a.rings[0]) ? f : a));
    const level = { a: 0, b: 1, ya: m.h, yb: m.h };
    roofs!.models.set(keys[i], {
      ...model,
      faces: [{ rings: [b.outer, ...b.holes], material: m.glass ? RoofMaterial.Glass : material === RoofMaterial.Glass ? material : RoofMaterial.Flat, color: m.glass ? new THREE.Color(GLASS) : color, gx: 0, gz: 0, pitch: 0, y: () => m.h }],
      steps: [],
      outline: model.outline.map((ring) => ring.map((edge) => ({ ...edge, spans: [level] }))),
      pieces: [],
      unseen: false,
    });
  });
}

/** The wing of the Tuchlaubenhof on Kleeblattgasse, which the data lacks: outline from the block model, height from the laser survey. */
const TUCHLAUBENHOF: Partial<BuildingRecord> = {
  id: 'fmzk-4006283843',
  h: 30.7,
  roofH: 0,
  roofShape: 'flat',
  outer: [
    [-52.07, -479.53], [-55.87, -475.3], [-40.78, -463.27], [-30.19, -474.57], [-31.91, -476.42], [-36.9, -482.06], [-41.3, -486.9],
    [-43.01, -487.47], [-48.3, -483.17], [-46.73, -481.4], [-50.36, -478.01],
  ],
};

/** Slopes of green sheet that the picture from the air shows as grey, by house (commons: Am Hof 2 Ansicht 1.jpg). */
// the patches on the roofs have a colour of their own: GREEN in coverPack.ts
const COPPER: Record<string, string> = { w1435247368: '#7fa698' };

export function sheathe(roofs: Roofs): Roofs {
  for (const [id, color] of Object.entries(COPPER)) {
    const model = roofs.models.get(id);
    if (!model) continue;
    for (const f of model.faces)
      if (f.material === RoofMaterial.Grey && f.pitch > 0.25) {
        f.material = RoofMaterial.Copper;
        // keeps how light each slope is next to the others
        f.color.lerp(new THREE.Color(color), 0.85);
      }
    roofs.models.set(id, model);
  }
  return roofs;
}

/** The narrow lawns between the stone coping and the path are absent from the survey.
 * Give them the same surface and grass as the lawns alongside them, with a hole for each pool. */
function poolLawn(x: number, z: number, inner = 3.88, outer = 4.46): RoadsDetail['surfaces'][number] {
  const ring = (r: number) => Array.from({ length: 48 }, (_, i) => {
    const angle = (i * Math.PI) / 24;
    return [x + r * Math.sin(angle), z + r * Math.cos(angle)];
  }).flat();
  return ['UN', 'WI', 0.3, 0, ring(outer), ring(inner)];
}

/** The surveyed lawn stops short of the lobes in the Volksgarten.
 * Follow the measured waterline under the coping, overlapping the lawn at its outer edge. */
function roseGardenLawn(): RoadsDetail['surfaces'][number] {
  const [, ...outline] = basins['volksgartenbrunnen-becken'][0];
  const angle = THREE.MathUtils.degToRad(180 - 188);
  const c = Math.cos(angle), s = Math.sin(angle);
  const ring = (scale: number) => Array.from({ length: outline.length / 2 }, (_, i) => {
    const x = outline[2 * i], z = outline[2 * i + 1];
    return [-682.6 + (x * c + z * s) * scale, -200.2 + (z * c - x * s) * scale];
  }).flat();
  return ['UN', 'WI', 0.33, 0, ring(1.23), ring(1.016)];
}

export function bedSurfaces(buildings: BuildingRecord[]): RoadsDetail['surfaces'] {
  const beds: RoadsDetail['surfaces'] = buildings.filter((b) => BEDS.includes(b.id)).map((b) => ['UN', 'WI', 0.34, 0, b.outer.flat()]);
  beds.push(poolLawn(-696, 228.3), poolLawn(-736, 183.1), poolLawn(-672.5, 126.2), poolLawn(-632.4, 171.7));
  beds.push(poolLawn(-605, -152.6, 6.07, 7.28), roseGardenLawn());
  return beds;
}

export function correct(data: CityData, roads: RoadsDetail | null): void {
  roads?.surfaces.push(...bedSurfaces(data.buildings));
  data.buildings = data.buildings.filter((b) => !isOpen(b));
  data.buildings.push({ ...data.buildings.find((b) => b.id === 'r6526923')!, ...TUCHLAUBENHOF });
  for (const b of data.buildings) {
    Object.assign(b, CORRECTIONS[b.id]);
    if (isStand(b)) Object.assign(b, { h: STAND_HEIGHT, levels: 1, roofShape: 'flat' });
    // the outline follows the Schweizertor, which has its own mesh: back to the line of the wall, one point per edge of the roof model
    if (b.id === 'w293340846') {
      const near = b.outer.filter(([x, z]) => Math.hypot(x + 334.3, z + 105.1) < 3.7);
      const [[ax, az], [bx, bz]] = [near[0], near[near.length - 1]];
      near.forEach((p, i) => {
        const t = [0, 0.01, 0.02, 0.98, 0.99, 1][i];
        p[0] = ax + (bx - ax) * t;
        p[1] = az + (bz - az) * t;
      });
    }
  }
}
