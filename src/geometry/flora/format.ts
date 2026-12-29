/** What `scripts/trees/bake.ts` writes into public/data/trees/trees.bin, with a table of contents in models.json: the grown trees as lines with a thickness, and their shoots. */

/** the numbers of a place in a tree run from -1 to 1 over so many metres */
export const REACH = 32;
/** and so do thicknesses, 0 to 1 */
export const THICKEST = 1.6;
/** greatest optical depth of a crown, and of its change with the direction */
export const TAU = 5;
/** longest branch, metres */
export const LONGEST = 40;
/** width of the textures the lists of shoots, points and trees lie in */
export const WIDE = 1024;
/** bytes of a shoot and of a point of a branch */
export const SHOOT = 20, POINT = 12;

export interface Model {
  /** how it grows, see scripts/trees/species.ts */
  kind: string;
  h: number;
  r: number;
  /** height of the lowest limbs */
  clear: number;
  /** radius of the trunk */
  girth: number;
  /** mean width of a shoot, metres */
  size: number;
  shoots: number;
  points: number;
  /** points of each branch, the thickest first */
  branches: number[];
  /** where its packed shoots, then its points lie in the file, and how many bytes they take */
  at: [number, number, number, number];
}
export interface Head {
  models: Model[];
  /** pictures of leaves and of bark, in the order of the layers */
  leaves: Array<{ name: string; /** metres its picture shows */ span: number; /** 1: it has a picture without leaves */ bare: number }>;
  barks: Array<{ name: string; /** metres it shows across and up */ size: [number, number] }>;
}

/** a direction as two numbers from -1 to 1 */
export function fold([x, y, z]: [number, number, number]): [number, number] {
  const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1;
  let [u, v] = [x / s, z / s];
  if (y < 0) [u, v] = [(1 - Math.abs(v)) * (u < 0 ? -1 : 1), (1 - Math.abs(u)) * (v < 0 ? -1 : 1)];
  return [u, v];
}
