import type { CityData } from '../../../types';
import { mark } from '../../../render/shading';
import { meshes, Part } from '../../heroes/iconicKit';

/**
 * Colours written `clean#rrggbb` get a material of their own, on which no soot streaks run down: for fresh white paint (the temple was
 * restored in 2010-11), joinery and painted sheet metal.
 */
export function keepClean(data: CityData): void {
  const swatch = new Part();
  swatch.tri('clean#ffffff', [0, 0, 0], [1, 0, 0], [0, 1, 0]);
  for (const m of meshes(swatch, data)) if (!Array.isArray(m.material)) mark(m.material, 'G_CLEAN');
}
