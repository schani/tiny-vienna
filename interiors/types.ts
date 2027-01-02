import type * as THREE from 'three';

/**
 * A shop interior that is modelled in full detail, rendered once by a path tracer from 25 points in front of its window, and then shown
 * in the city from those pictures and their depths. Nothing in this folder is delivered with the site except the pictures.
 *
 * Metres. The window plane is z = 0, the room lies behind it at negative z, x runs to the right as seen from the street, y = 0 is the
 * floor of the shop.
 */
export interface Interior {
  /** folder name, also the name of the delivered files */
  slug: string;
  /** as in public/data/shops.json: name of the business and id of its building */
  shop: { name: string; building: string };
  /** width, height, depth of the room */
  size: [w: number, h: number, d: number];
  /** the part of the plane z = 0 through which one looks: all panes and glass doors of one side of the shop together */
  aperture: { x0: number; x1: number; y0: number; y1: number };
  /** a corner shop has a second one: the plane through `at`, turned by `turn` radians about the y axis */
  side?: { at: [x: number, z: number]; turn: number; x0: number; x1: number; y0: number; y1: number };
  /** Print asset stem, excluding a numeric tile suffix. The source stays offline. */
  boards?: Record<string, { photo: string; source?: string; sharp?: boolean; painted?: boolean }>;
  things: Thing[];
  lamps: Lamp[];
}

/** Closed or open triangles with one surface. What is repeated is given once with `places`. */
export interface Thing {
  geometry: THREE.BufferGeometry;
  surface: Surface;
  places?: THREE.Matrix4[];
}

export interface Surface {
  /** linear, 0 to 1; multiplies the picture and the vertex colours, if there are any */
  color: [r: number, g: number, b: number];
  /** picture drawn by us or a CC0 material: path from the repository root; uses the uv of the geometry */
  map?: string;
  roughness: number;
  metal?: number;
  /** 0 to 1: glass of vitrines, bottles; the ray goes on behind it */
  clear?: number;
  /** Drawn at runtime. Keep its shadows and reflections in the capture. */
  indirectOnly?: boolean;
  /** index of refraction where `clear` is set, default 1.5 */
  ior?: number;
  /** light it gives off, in the unit of the lamps: lit signs, screens, light boxes */
  glow?: [r: number, g: number, b: number];
}

/** Light of the shop itself. Daylight from the street through the window is added by the renderer as a second, separate picture. */
export interface Lamp {
  /** daySpot supplies direct light in the daytime capture only. */
  kind: 'ball' | 'disc' | 'strip' | 'daySpot';
  at: [x: number, y: number, z: number];
  /** radius; for a strip half its width */
  r: number;
  /** direction a disc shines to, or the way from the middle to the end of a strip */
  to?: [x: number, y: number, z: number];
  /** half the opening of the beam of a disc in degrees, default 60 */
  beam?: number;
  color: [r: number, g: number, b: number];
  /** lumens */
  lm: number;
}
