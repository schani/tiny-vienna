import type { TreeRecord } from '../../types';

/** What each genus of the register grows like, which leaves and bark it has and what becomes of it in autumn. The names of the pictures and habits are those of scripts/trees/species.ts. */
export interface Kind {
  /** ways of growing; for each tree the one that has to be stretched least is taken */
  grows: string[];
  leaf: string;
  bark: string;
  /** colours of the leaves late in October (sRGB), and how many still hang */
  autumn: string[];
  left: number;
  /** colour of its flowers in spring, where they hide the leaves */
  bloom?: string;
}
const kind = (grows: string, leaf: string, bark: string, autumn: string, left = 0.7, bloom?: string): Kind => ({ grows: [...grows.split(' ')], leaf, bark, autumn: autumn.split(' '), left, bloom });

const YELLOW = '#c4a02c #b08c2c #a69a3a';
const KINDS: Record<string, Kind> = {
  tilia: kind('lime young', 'tilia', 'furrowed', '#d0ac30 #bc9a30 #a8a03c', 0.6),
  acer: kind('maple young', 'acer', 'furrowed', '#b4a83a #d6b02c #dba624 #d2902a #b86428', 0.65),
  platanus: kind('plane young', 'platanus', 'plane', '#a8862e #9a8a3a #8c8c44', 0.85),
  aesculus: kind('chestnut young', 'aesculus', 'plates', '#bc8a30 #ac7430 #c49c3a', 0.5),
  celtis: kind('vase young', 'celtis', 'smooth', '#b8a040 #a49c44 #98964a', 0.75),
  sophora: kind('feather young', 'sophora', 'plates', '#9c9c40 #a8a03c #869048', 0.85),
  robinia: kind('feather young', 'robinia', 'oak', '#b4a848 #a0a04c #98984c', 0.65),
  gleditsia: kind('feather young', 'robinia', 'smooth', '#ccaa30 #bca038', 0.5),
  koelreuteria: kind('feather small young', 'fraxinus', 'furrowed', '#c48a2c #b87428 #b09038', 0.7),
  fraxinus: kind('lime feather young', 'fraxinus', 'furrowed', '#c0a43a #a08a3c #8c4c34', 0.5),
  ailanthus: kind('feather young', 'fraxinus', 'smooth', '#a89c40 #a09038', 0.6),
  gymnocladus: kind('feather young', 'robinia', 'plates', '#c4a838 #b49c3c', 0.4),
  juglans: kind('chestnut feather young', 'fraxinus', 'oak', '#8c7434 #7c6830', 0.4),
  ulmus: kind('vase lime young', 'ulmus', 'plates', '#b8a03c #a89838 #90904a', 0.7),
  carpinus: kind('lime young', 'ulmus', 'smooth', '#b49838 #a07c34 #94883c', 0.8),
  prunus: kind('small vase young', 'prunus', 'cherry', '#b4561f #a03c22 #b87c2c', 0.5, '#f0d4dc'),
  malus: kind('small young', 'prunus', 'cherry', '#b08c38 #a07434', 0.55, '#efdfe2'),
  crataegus: kind('small young', 'ulmus', 'oak', '#a05c28 #94742e', 0.6, '#eceade'),
  pyrus: kind('small lime young', 'fagus', 'plates', '#a84a22 #8c3022 #b4782a', 0.8, '#ecebe2'),
  magnolia: kind('small vase young', 'fagus', 'smooth', '#a48c3c #8c7434', 0.6, '#e6ccd6'),
  cercis: kind('small young', 'catalpa', 'smooth', '#c0a43c #ac983e', 0.6, '#c87aa4'),
  quercus: kind('maple column young', 'quercus', 'oak', '#96682c #87602e #a07c34', 0.9),
  fagus: kind('lime young', 'fagus', 'smooth', '#a8622a #96562a #b07c30', 0.85),
  betula: kind('vase young', 'betula', 'birch', '#ccaa34 #bfa03a', 0.55),
  populus: kind('column young', 'betula', 'furrowed', '#c4a834 #b09c3c', 0.6),
  catalpa: kind('small maple young', 'catalpa', 'furrowed', '#a8a044 #989848', 0.6),
  paulownia: kind('maple feather young', 'catalpa', 'smooth', '#7c8440 #8c8840', 0.7, '#b4a2c8'),
  ginkgo: kind('vase lime young', 'ginkgo', 'furrowed', '#dcb420 #d4b02c', 0.8),
  morus: kind('maple young', 'tilia', 'furrowed', YELLOW),
  liriodendron: kind('lime young', 'vitis', 'furrowed', '#cca22c #bc9430'),
  liquidambar: kind('maple young', 'vitis', 'furrowed', '#94301e #a8541e #70283c', 0.85),
  pterocarya: kind('feather chestnut young', 'fraxinus', 'oak', YELLOW),
  cladrastis: kind('feather small young', 'fraxinus', 'smooth', YELLOW),
  parrotia: kind('small lime', 'fagus', 'smooth', '#a8481c #b8742a', 0.8),
  salix: kind('vase', 'prunus', 'oak', '#a8a044 #98984a', 0.8),
  tamarix: kind('small vase', 'robinia', 'furrowed', '#b09c48', 0.6, '#dcb4c4'),
  pinus: kind('pine', 'pinus', 'pine', '', 1),
  cedrus: kind('pine fir', 'pinus', 'pine', '', 1),
  taxus: kind('yew', 'taxus', 'cherry', '', 1),
  picea: kind('fir', 'taxus', 'pine', '', 1),
  metasequoia: kind('fir', 'taxus', 'cherry', '#a8602c #985428', 0.8),
};
const LIKE: Record<string, string> = {
  hibiscus: 'cercis', davidia: 'tilia', corylus: 'tilia', cornus: 'magnolia', sambucus: 'crataegus', sorbus: 'fraxinus', zelkova: 'ulmus', ostrya: 'carpinus', elaeagnus: 'salix', chitalpa: 'catalpa',
  broussonetia: 'morus', tetradium: 'fraxinus', rhus: 'koelreuteria', thuja: 'taxus', platycladus: 'taxus', chamaecyparis: 'picea', cupressocyparis: 'picea', abies: 'picea', calocedrus: 'picea', sequoiadendron: 'picea',
};
const CLIPPED: Kind = { ...KINDS.tilia, grows: ['clipped'] };

/** leaves for which others stand on the tree; on the ground they are themselves */
export const DRAWN_AS: Record<string, string> = { robinia: 'sophora', ulmus: 'prunus', betula: 'prunus', vitis: 'acer' };

/** Trees without a name are what grows next to them, else one of the commonest of the district. */
export function kindsOf(trees: TreeRecord[], luck: (t: TreeRecord) => number): Kind[] {
  const known = (s?: string) => (s ? (KINDS[s] ? s : LIKE[s]) : undefined), near = new Map<string, TreeRecord[]>(), CELL = 30;
  for (const t of trees) if (known(t.s) && !t.conifer) {
    const k = `${Math.floor(t.x / CELL)} ${Math.floor(t.z / CELL)}`;
    near.set(k, [...(near.get(k) ?? []), t]);
  }
  const OFTEN = ['acer', 'acer', 'tilia', 'tilia', 'celtis', 'aesculus', 'platanus', 'sophora', 'prunus', 'fraxinus'];
  return trees.map((t) => {
    if (t.y !== undefined) return CLIPPED;
    const name = known(t.s);
    if (name) return KINDS[name];
    if (t.conifer) return luck(t) < 0.5 ? KINDS.pinus : KINDS.taxus;
    let best: string | undefined, least = CELL;
    const x = Math.floor(t.x / CELL), z = Math.floor(t.z / CELL);
    for (let i = x - 1; i <= x + 1; i++) for (let j = z - 1; j <= z + 1; j++)
      for (const o of near.get(`${i} ${j}`) ?? []) {
        // one that is as large counts as nearer
        const d = Math.hypot(o.x - t.x, o.z - t.z) + 12 * Math.abs(Math.log(o.h / t.h));
        if (d < least) [best, least] = [known(o.s), d];
      }
    return KINDS[best ?? OFTEN[Math.floor(luck(t) * OFTEN.length)]];
  });
}
