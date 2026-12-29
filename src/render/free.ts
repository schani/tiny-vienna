import type { TypedArray } from 'three';

/**
 * Gives the memory of an array back at once. Browsers count only small objects and clear away large dead arrays late:
 * loading the city left gigabytes of them. The array must own its whole buffer, and nobody may read it again.
 */
const SMALL = 8192;
export function free(a: TypedArray | null | undefined): void {
  const buffer = a?.buffer as (ArrayBuffer & { transfer?: (size: number) => ArrayBuffer }) | undefined;
  if (buffer && buffer.byteLength > SMALL && buffer.byteLength === a!.byteLength) buffer.transfer?.(0);
}
