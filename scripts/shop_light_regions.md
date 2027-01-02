# Comparing shop lighting

Use a local JSON object mapping the shop slug to a photograph path. Paths
are relative to the JSON file or absolute. For a reference that needs a crop,
supply an array of the path followed by normalized left, top, right and bottom.
Keep photographs outside the repository. Each room's sources document names
the photographer or the business.

Run the walking shader against the packed files with Mesa and basisu.

```sh
python -I scripts/check_shop_apertures.py "$BASISU" --photos refs.json \
  --regions scripts/shop_light_regions.json --save /tmp/shop-views
```

The test checks every opening by default. To run a subset, append shop slugs.
The four values for each field are normalized left, top, right and bottom.
The first box covers the photograph. The second covers the 1.5 m central
view trimmed to the opening. Take a straight-on crop of the same photograph
when adding new fields. Keep the limits independent of the room.

| Room | Reference in the room's source notes | Visible surfaces |
| --- | --- | --- |
| Ellert | Stephansplatz exterior, stephansplatz_1.jpg | Right display case with two tiers. The sales room behind the doorway has different finishes. |
| Haas & Haas | H_H_Teedosen | Vault, cabinet, lip and decorated tins. The exterior at left clips to white. |
| Bucherer | Shopping Guide store view with central flowers and two rear cases | Ceiling, dark panelling, pale case, floor and upholstery. |
| Zanoni | Lugeck counter with a dark-coated customer and an illustrated sticker at lower left | Counter skirt, menu light box, ice cream and service wall. |

The per-field limit is six units of CIE L* under D65. The full-frame mean
ranks rooms for inspection and does not determine acceptance. The probe
measures a room without the common street exposure, glass and reflections.
For the latter use the city at device pixel ratio 2 with the display standing
in its actual facade.

```sh
PAVEMENT=1 node scripts/check_shop_exposure.mjs http://localhost:5173 /tmp/shop-street ellert haas-haas bucherer zanoni
```

Inspect each saved image at midday and dusk. Facade statistics come from a
band above the opening, so verify that this band contains the wall rather
than an awning, another window or a sign before interpreting the result.
