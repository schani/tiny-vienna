# Sculpting Vienna's statues

Every monument is code in `works/*.ts`, baked to `public/data/statues.{json,bin}`.

```bash
npm run dev                                                     # lab + city server
node sculpture/bake.ts mozart goethe                            # bake some (into .statue-cache)
node sculpture/shoot.mjs out.png "ids=mozart&az=0,-35,90&el=10" # photo | renders at bearings relative to the front
npm run statues                                                 # bake all and pack for the city
```

Lab options: `p=0,2` photo numbers, `photo=key` other photo folder, `el` camera elevation, `y0=&y1=` crop a height range, `at=x,y,z&half=0.4` close-up of one spot, `size=700` picture size, `lod=1` far mesh.
Photos: `reference/photos/<key>/N.jpg`, authors and licences in `reference/photos/meta.json` or in `meta.json` beside them.

## Rules

- **Photo first.** Open the photos before modelling. Pose, dress, attributes, which hand holds what, pedestal shape, proportions and colour all come from them, never from memory. Photos are often three-quarter views: work out the true front.
- **True size in metres.** Total heights and figure-to-pedestal ratios measured off the photo.
- +Y up, front faces +Z, the figure's own left is +X (right side of a frontal photo).
- Figures are authored as a 1.8 m human around the origin, then `s.at({ pos, ry, scale }, () => human(s, {...}))`. `at` with `ry` turns the front toward +X. `rx` pitches forward.
- Soft parts inside one `s.piece(() => {...}, cell)` melt together. Without an explicit piece each call is its own piece. `cell` is in world metres (after scale): 0.035-0.045 for figures, 0.06-0.09 for rocks and big ornament. Nothing thinner than about 1.2 cells survives, so make swords and staffs at least 0.02 thick in figure units.
- Hands: `holdL/R` = shaft direction the fist closes round, `palmL/R` = open hand. Without either, a hand grips the nearest rod, hilt or rein, or hangs relaxed.
- Faces: `traits` (nose, brow, cheeks, lips…) and `locks` (length, parting, fullness) give each head its own features.
- Cloth: `drape(s, rows)` from `lib/drape.ts` falls over whatever is already sculpted. Sculpt the body first.
- `s.nearTris`, `s.farTris` cap a work's two meshes.
- `k` is blend radius: 0.005-0.015 keeps an attribute crisp against the body, 0.05+ melts.
- Masonry is `stack`, `frustum`, `lathe`, `block`: crisp and cheap.
- Inscriptions: `letter`, `inscribe` from `letters.ts`, raised (`depth`) or chiselled (0), in the near mesh only, so never inside `nearOnly`. Wording, line breaks and typeface follow the photo; where it is not readable the field stays plain.
- Fine metal ornament (leaves, scrolls, festoons, mouldings, crowns): `ornament.ts`.
- Budget: single figure under 60k triangles, big monument under 150k.
- `x`,`z` come from OSM. `facing` is the compass bearing the front looks toward (0 N = -z, 90 E = +x).
- `jets` are ballistic water streams in local metres, only where the photos show water.
- Sculpture that belongs to a building (portal groups, attic figures, atlantes, trophies) is a work with `fixed: true`: no stop of the tour, a click goes to the building. `also` repeats it at more places. `wall` names the building's record.
- `about`: one or two plain factual sentences. Dates and names from `reference/catalogue.json` (the Wikipedia list of public art in the Innere Stadt).

`lib/figure.ts` documents every pose and costume option, `lib/animals.ts` horse/rider/lion/eagle/dolphin/rocks, `lib/materials.ts` the tones. `works/exemplars.ts` shows the expected level of finish.

## Typefaces

`faces.ts` holds only the letters used; licence texts in `typefaces/`.

| face | typeface | licence |
|---|---|---|
| roman | [Cinzel](https://github.com/google/fonts/tree/main/ofl/cinzel) | SIL OFL 1.1 |
| textura | [Manufacturing Consent](https://github.com/google/fonts/tree/main/ofl/manufacturingconsent) | SIL OFL 1.1 |
| antiqua | Gentilis Bold, from three.js `examples/fonts` | MgOpen licence |
| humanist | Optimer Regular, from three.js `examples/fonts` | MgOpen licence |
| sans | Helvetiker Bold, from three.js `examples/fonts` | MgOpen licence |
