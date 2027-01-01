// node scripts/audit_shops.mjs > shops.tsv
// Catalogue of the POI-driven street signs. Candidate source photographs
// are indexed by their captions. A name match is not a visual verification.
import { readFileSync } from 'node:fs';
import { resolveShopStyle, SHOP_OVERRIDES } from '../src/geometry/shopStyles.ts';
const { pois, facades } = JSON.parse(readFileSync('public/data/shops.json'));
const photos = JSON.parse(readFileSync('reference/streets/meta-shops.json'));
const normal = (s) =>
  s
    .normalize('NFD')
    .toLocaleLowerCase('de')
    .replace(/ß/g, 'ss')
    .replace(/[^\p{L}\d]/gu, '');
const refs = photos.map((p) => [normal(p.shows || ''), p.path]);
const rows = [];
for (const p of pois) {
  const street = p.street || facades[p.b]?.find(([e]) => e === p.e)?.[1] || '';
  const st = resolveShopStyle(p, street, 0, 0);
  const names = [p.name, p.brand].filter(Boolean).map(normal);
  const images = refs.filter(([s]) => names.some((n) => n.length >= 4 && s.includes(n))).map(([, path]) => path);
  const risk =
    !names.length && !st.label
      ? '5 unnamed'
      : !st.label && names.length
        ? '1 empty'
        : !names.includes(normal(st.label))
          ? '2 different'
          : !images.length
            ? '3 no caption'
            : '4 candidate';
  rows.push([
    risk,
    p.osm,
    p.b,
    street,
    p.hn,
    p.name,
    p.brand,
    st.label,
    st.letters,
    st.setting.face,
    SHOP_OVERRIDES[p.osm] || SHOP_OVERRIDES[p.name] ? 'custom' : 'default',
    images.join(' '),
  ]);
}
console.log('Review\tOSM\tBuilding\tStreet\tNumber\tMapped shop\tBrand\tBase label\tPlacement\tFace\tStyle\tPossible photo sources');
for (const row of rows.sort()) console.log(row.join('\t'));
