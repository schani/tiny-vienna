import { Part } from '../../heroes/iconicKit';
import { centre } from './centre';
import { courts } from './court';
import { dome } from './dome';
import { forecourt } from './forecourt';
import type { Style } from './parts';
import { roofs } from './roof';
import { shell } from './shell';

/** right and forward axis of each museum on the map, dome in the middle; the two face each other */
export const PLACE = { khm: { x: -622.196, z: 247.351, ry: Math.atan2(0.66562, 0.74629) + Math.PI }, nhm: { x: -746.135, z: 107.431, ry: Math.atan2(0.66562, 0.74629) } };

const BASE: Omit<Style, 'key' | 'lines' | 'slate' | 'roof'> = {
  wall: 'slab#dccfb3', stone: '#dfd3b9', tones: ['#e2d6bc', '#dbceb0', '#e0d2b6', '#d8ccb2', '#e4d8c0'], rough: '#d3c6a9', carved: '#e2d8c3', ground: '#cfc2a6',
  marble: 'marble#cba595', tablet: 'marble#b98472', gold: 'metal#c9973f', wood: '#855432', pane: '#3b4650',
};
export const STYLES: Record<'khm' | 'nhm', Style> = {
  khm: { ...BASE, key: 'khm', slate: 'scale#6b5766', roof: 'seam#6d7a76', lines: ['DEN DENKMÆLERN DER KUNST UND DES ALTERTHUMS', 'KAISER FRANZ JOSEPH I.', 'MDCCCLXXXI.'] },
  nhm: { ...BASE, key: 'nhm', slate: 'scale#5e5866', roof: 'seam#c3cdbd', lines: ['DEM REICHE DER NATUR UND SEINER ERFORSCHUNG', 'KAISER FRANZ JOSEPH I.', 'MDCCCLXXXI.'] },
};

export function museum(key: 'khm' | 'nhm'): Part {
  const s = STYLES[key];
  const p = new Part();
  shell(p, s);
  centre(p, s);
  dome(p, s);
  roofs(p, s);
  courts(p, s, { eaves: key === 'khm' ? 28.9 : 28.6 });
  forecourt(p, s);
  const world = new Part();
  const { x, z, ry } = PLACE[key];
  world.add(p, x, 0, z, ry);
  return world;
}
