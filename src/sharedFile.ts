/** Duplicates share a file within the same folder in a published build. */
declare const __SHARED_FILES__: Record<string, string>;
export function sharedFile(dir: string, file: string): string {
  if (typeof __SHARED_FILES__ === 'undefined') return file;
  return __SHARED_FILES__[dir + '/' + file] ?? file;
}
