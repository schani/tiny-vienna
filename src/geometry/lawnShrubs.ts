import survey from './lawnShrubs.json';

// Clipped crowns in the 2025 Stadt Wien orthophoto. Radius from the
// sunlit outline, height from people and cars in the ground photographs:
// Commons, Austria Vienna 2022-67.jpg and Innere Stadt, 1010 Vienna,
// Austria - panoramio (58).jpg. See scripts/check_lawn_shrubs.py.
export const lawnShrubs = survey.plants.map(([x, z, r, h, tapered]) => ({ x, z, r, h, clipped: true, tapered: !!tapered }));

// Some of these are also in the tree layer: its automatic crown detector
// interpreted the shadow as part of a tall tree. Keep registered trees.
const replaced = new Set(survey.replace.map(([x, z]) => x + ',' + z));
export function clippedCrown(x: number, z: number) {
  return replaced.has(x + ',' + z);
}
