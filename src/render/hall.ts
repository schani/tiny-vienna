import type * as THREE from 'three';
import type { Visitors } from './guests';

/** Halls one can walk into: what the renderer of insides (nave.ts) and the way in (indoors.ts) must know about each. Every hall has axes of its own, in metres: x along it, y up, 0 where the city has its ground. */

type V3 = readonly [number, number, number];
/** corner, size in metres and cells of the grid the light is baked into, and of the coarser one for the sun; see scripts/bake_dom_light.ts */
export interface Box { from: V3; size: V3; cells: V3; coarse: V3 }

export interface Hall {
  key: string;
  /** what the street sign says to somebody inside */
  title: string;
  /** what its surfaces are made of; the place in the list goes with every corner */
  stuff: readonly string[];
  /** under public/data */
  files: { shapes: string; light: string; sheet: string; /** shapes besides the one called stone, and how often: signs of x and z for each time */ more?: ReadonlyArray<{ name: string; turns: ReadonlyArray<readonly [number, number]> }> };
  /** a picture for the lighting pass alone, w by h pixels: painted vaults at its top, from the row `spines` on the photographed backs of books, from the row `outside` on what one sees out of the windows */
  paint?: { w: number; h: number; spines: number; outside: number; vaults: string; backs: string; view: string };
  box: Box;
  /** cells of the grid that tells which lamps reach a place */
  lamps: V3;
  /** Daytime dimmer on the large hanging candle groups. */
  dayChandeliers?: number;
  /** Diffuse daylight admitted through the windows, relative to the sky bake. */
  windowGain?: number;
  /** the air in which dust floats, how far one sees it, and up to where it glints */
  air: { from: V3; to: V3; long: number; top: number };
  /** what the picture of the sun's shadows has to show */
  sun: { mid: V3; corners: V3[] };
  /** places that mirror images are taken from, 16 at most; the nearest two count */
  places: V3[];
  /** the walls such an image is bent to, metres from its place, and heights of floor and ceiling */
  room: Record<'wide' | 'deep' | 'low' | 'high', number | string>;
  /** height of the polished floor before somebody's eyes */
  mirror(eye: THREE.Vector3): number;
  /** whether the open leaves of the door are to be drawn for these eyes; from outside the city does it */
  leaves(eye: THREE.Vector3): boolean;
  /** who visits it, see guests.ts */
  visitors?: Visitors & { floor: number };
  /** parts of the shaders, see naveShader.ts */
  glsl: {
    /** `vec4 mosaic( vec2 q, float wide, vec3 paint )`: colour of the panes, and whether there is one */
    panes: string;
    /** `vec3 around( vec3 p, vec3 r, float rough )`: a mirror image of the room before there is a picture of it */
    around: string;
    /** what one sees in and through a window; returns */
    glass: string;
    /** height over the floor */
    high: string;
    surfaces: string;
    /** what eyes make of the baked light `r.light` with so much `day` and `uLamps`: they see into dark corners better than a camera */
    eyes?: string;
    /** shade of the visitors: `float crowd( vec3 p, vec3 n )`, `float unshaded( vec3 p, vec3 sun )` */
    crowd?: string;
    /** and of the colours of the whole picture, once they are used to them */
    white?: V3;
    /** Fixed adaptation at midday and after dark, in linear sRGB. */
    balance?: readonly [THREE.Matrix3, THREE.Matrix3];
  };
}
