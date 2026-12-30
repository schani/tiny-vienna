/**
 * Signs are drawn with typefaces that come with the site, under the names of those they stand for: signs then look alike on every machine, and what is measured here fits
 * what was drawn where the opening view was baked, see shipped.ts. Without them the machine's own do.
 */
let coming: Promise<void> | undefined;
export const typefaces = (folder: string): Promise<void> =>
  (coming ??= (async () => {
    const known = (self as unknown as { fonts?: FontFaceSet }).fonts ?? document.fonts;
    const list = (await (await fetch(`${folder}index.json`)).json()) as Array<[name: string, file: string, weight: string, style: string]>;
    await Promise.all(list.map(async ([name, file, weight, style]) => known.add(await new FontFace(name, `url("${folder}${file}")`, { weight, style }).load())));
  })().catch((e) => console.warn('no typefaces', e)));
