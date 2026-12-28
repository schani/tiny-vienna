/** Places of the paintings and inscriptions on public/data/dom-pictures.jpg: left, foot, right and top, from 0 to 1. Where they come from: README, "Stephansdom inside". */
export const SHEET = {
  stephanus: [0.00195, 0.56886, 0.25586, 0.99800],
  geburt: [0.25977, 0.58882, 0.47461, 0.99800],
  katharina: [0.47852, 0.61876, 0.69336, 0.99800],
  karl: [0.69727, 0.62874, 0.90234, 0.99800],
  josef: [0.00195, 0.22555, 0.22656, 0.56487],
  frauen: [0.23047, 0.25549, 0.44531, 0.56487],
  slab0: [0.44922, 0.34531, 0.59570, 0.56487],
  slab1: [0.59961, 0.34531, 0.74609, 0.56487],
  slab2: [0.75000, 0.34531, 0.89648, 0.56487],
  slab3: [0.00195, 0.00200, 0.14844, 0.22156],
  slab5: [0.15234, 0.00200, 0.29883, 0.22156],
  putten: [0.30273, 0.04192, 0.42969, 0.22156],
  maria: [0.43359, 0.05190, 0.55078, 0.22156],
  kroenung: [0.55469, 0.08683, 0.75977, 0.22156],
  slab4: [0.76367, 0.09182, 0.96875, 0.22156],
} satisfies Record<string, [number, number, number, number]>;
/** height of the whole for a width of 1 */
export const RATIO = 2004 / 2048;
export type Sheet = keyof typeof SHEET;
