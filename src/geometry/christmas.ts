import * as THREE from 'three';
import type { CityData } from '../types';
import { Kit } from './christmas/kit';
import { buildMarkets } from './christmas/markets';
import { christmasMaterials } from './christmas/materials';
import { hangStreets, type Kits } from './christmas/streets';

/**
 * Street lights and Christmas markets of the season 2025/26.
 *
 * Seen on photographs (rights reserved unless a licence is given):
 *  - all lit streets: wienerleben.wko.at "Alle Wiener Weihnachtsbeleuchtungen" (Krewenka / Steinbrenner), wien.info
 *  - Graben: Commons "Graben Weihnachtsbeleuchtung 1" (Geolina163, CC BY-SA 4.0, 2023), "WA1214 54 Graben Vienna Christmas
 *    lights 2024" (VasuVR, CC BY 4.0), "Wien IMG 0997" (Imoti95, CC0, 2025), vienna.at 8419822
 *  - Kohlmarkt: Commons "Wien, Kohlmarkt, Weihnachtsbeleuchtung (1)" (Palickap, CC BY-SA 4.0, 2019)
 *  - Rotenturmstraße: Commons "Wien, Rotenturmstraße, Weihnachtsbeleuchtung (3)" (Palickap, CC BY-SA 4.0, 2018), wien.orf.at 3331064
 *  - Neuer Markt: Commons "Neuer Markt Providentia-Brunnen Weihnachtsdekoration Köchert Sterne 01, 03" (Geolina163, CC BY-SA 4.0, 2023)
 *  - Habsburgergasse: vol.at 9840422 (2025)
 *  - Stephansplatz: Commons "Stephansplatz Weihnachtsmarkt 2023 01-07" (Geolina163, CC BY-SA 4.0), visitingvienna.com
 *  - Am Hof: weihnachtsmarkt-hof.at (plan 2025, photos 2024), Commons "Wien, Am Hof, Weihnachtsmarkt" (Palickap, CC BY-SA 4.0, 2018)
 *  - Freyung: Commons "At Vienna 2025 226-233" (Mike Peel, CC BY-SA 4.0), "Freyung Weihnachtsmarkt 2023" (Geolina163, CC BY-SA 4.0),
 *    altwiener-markt.at, visitingvienna.com
 * Sizes and numbers: wien.orf.at 3277545, 3281514, 3326287; wko.at. Tuchlauben and Naglergasse only from text (OTS_20211020_OTS0033).
 */

export interface ChristmasLight {
  x: number;
  y: number;
  z: number;
  color: string;
  /** relative to a street lamp = 1 */
  power: number;
  /** metres */
  reach: number;
}

export interface Christmas {
  /** shown in winter only */
  group: THREE.Group;
  instanced: THREE.InstancedMesh[];
  /** sources for the light grid */
  lights: ChristmasLight[];
  /** 0 day .. 1 night */
  setNight: (n: number) => void;
  update: (dt: number) => void;
}

export function buildChristmas(data: CityData): Christmas {
  const { strings, motifs, solid, night, time } = christmasMaterials();
  const group = new THREE.Group();
  group.name = 'christmas';
  const lights: ChristmasLight[] = [];
  const mesh = (kit: Kit, name: string, material: THREE.Material, shadow = false) => {
    const m = new THREE.Mesh(kit.build(), material);
    m.name = `christmas-${name}`;
    m.castShadow = m.receiveShadow = shadow;
    if (material !== solid) m.userData.moves = 0;
    group.add(m);
  };

  const kits: Kits = { strings: new Kit(), motifs: new Kit(), solid: new Kit(true), lights };
  hangStreets(kits, data.trees);
  const market = { ...kits, solid: new Kit(true) };
  const instanced = buildMarkets(market, solid);
  group.add(...instanced);
  mesh(kits.solid, 'fittings', solid);
  mesh(market.solid, 'market', solid, true);
  mesh(kits.strings, 'strings', strings);
  mesh(kits.motifs, 'motifs', motifs);

  return {
    group,
    instanced,
    lights,
    setNight: (n) => {
      night.value = n;
    },
    update: (dt) => {
      time.value = (time.value + dt) % 1000;
    },
  };
}
