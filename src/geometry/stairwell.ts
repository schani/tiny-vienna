/** Survey point is the head of the flight, not its centre. Same dimensions as scripts/ramps.py. */
export function stairwell(s: { x: number; z: number; r: number; len: number; w: number }, roofs?: Array<[string, number, number[]]>) {
  const u = Math.sin(s.r), v = Math.cos(s.r);
  const at = (a: number, o = 0): [number, number] => [s.x + u * a + v * o, s.z + v * a - u * o];
  const [x, z] = at(s.len / 2);
  const roofed = !!roofs?.some(([kind, , r]) => {
    if (kind !== 'glass') return false;
    let inside = false;
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
      if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) inside = !inside;
    return inside;
  });
  return { at, roofed, len: roofed ? 6.8 : s.len, w: roofed ? 5.2 : s.w };
}
