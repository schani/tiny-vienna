import type { Footrest } from '../life/roomSeat';
import type * as THREE from 'three';

/** All positions in terrace.ts metres, y includes the finished floor. */
export interface Context {
  shoulder?: (point: THREE.Vector3) => boolean;
  maxTextures: number;
  maxTextureSize: number;
  loader: THREE.TextureLoader;
  quality: 'high' | 'low';
  materials: Map<string, THREE.Material>;
  /** Cooperatively yield when the current slice reaches 5 ms. */
  checkpoint: () => Promise<void>;
}
export interface Place {
  footrest?: Footrest;
  x: number;
  y: number;
  z: number;
  /** Radians, 0 looks along +z, positive turns toward +x. */
  az: number;
  kind: string;
  /** Optional waypoints for staff on the same level. */
  way?: [number, number][];
}
export interface Part {
  build(ctx: Context): Promise<THREE.Group>;
  free(x: number, z: number, y?: number): boolean | number;
  update(group: THREE.Group, seconds: number, night: number, x?: number, y?: number, z?: number, inside?: boolean): void;
  dispose(group: THREE.Group): void;
  seats: readonly Place[];
  posts: readonly Place[];
}
