/** Prefetch at the nearest surveyed stair head, in any direction. Keep the
 * room through a turn back. A station's enclosing rectangle can include
 * whole blocks without an entrance, especially at Karlsplatz. */
export function nearEntrance(view: { x: number; z: number; near: boolean }, entrances: [number, number][], resident = false): boolean {
  return view.near && entrances.some(([x, z]) => Math.hypot(x - view.x, z - view.z) < (resident ? 200 : 120));
}
