import * as THREE from 'three';
import catalogue from '../flora/models.json';
import { groundHeight } from '../terrain';
import type { TreeRecord } from '../../types';
import { TREES } from './sites';

/** Christmas trees are grown ones among the trees of the city (geometry/trees.ts), which shows them in winter only; what hangs on them is built with the markets. */
export interface Feast extends TreeRecord { /** height of its foot */ foot: number; model: number; place: THREE.Matrix4 }

const model = catalogue.models.findIndex((m) => m.kind === 'fir'), { h: high, r: wide } = catalogue.models[model];
let list: Feast[] | undefined;
/** to be asked for once the ground is there */
export const feasts = (): Feast[] => (list ??= TREES.map(([x, z, over, h, r], i) => {
  const y = over + groundHeight(x, z), place = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), i * 2.1), new THREE.Vector3(r / wide, h / high, r / wide));
  return { x, z, foot: y, h, r, conifer: true, s: 'picea', col: '#3f5c38', model, place };
}));
