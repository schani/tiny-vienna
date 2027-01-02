# Exterior stone at St Stephen’s

Measurements are estimates from photographs. Local image scales come from the opening or cap in the same plane, with vertical foreshortening where the camera looks up. Bed and stretcher ranges describe readable stones, excluding cuts against mouldings. Lengths in the crossing tower are particularly uncertain. The choir uses the nave distribution.

| Area | Bed height, m | Length, m | Median b* in light / shelter |
|---|---|---|---|
| West middle | 0.27–0.49 | 0.53–1.14 | +10 / unavailable |
| West rose chapel | 0.18–0.42 | 0.36–1.05 | +15 / +7 |
| South-west pier | 0.40–0.77 | 0.54–1.31 | +16 / +13 |
| Chapel flank | 0.34–0.55 | 0.40–1.06 | +15 / +14 |
| Heidentürme | 0.34–0.64 | 0.55–1.24 | +9 / +4 |
| North crossing | 0.35–0.67 | 0.55–1.26 | +15 / +12 |

- [C.Stadler/Bwag, Wien – Stephansdom (3), CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Wien_-_Stephansdom_(3).JPG). In the 3840 px copy the 3.3 m rose spans about 220 px. In the crop starting at (2545,3160), the beds below it span 12–28 px and the exposed lengths 24–70 px. Light sample (315,170) to (594,363), recess (204,71) to (220,180). Tower crop (1030,750) to (1830,2150) scaled to 740 px tall. A 1.3 m light spans about 31 px. Middle wall estimate from below the parapet.
- [Jorge Franganillo, Vienna Stephansplatz, 23 May 2019, CC BY 2.0](https://commons.wikimedia.org/wiki/File:Vienna_Stephansplatz_(49579657281).jpg). Crop (830,440) to (1590,1420), scaled to 550 px wide. The 1.35 m cap is about 70 px across. Read the pier under the statue, then the courses below the sill and above the arch. The light here is diffuse.
- [Radler59, Wien Stephansdom-01, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Wien_Stephansdom-01.jpg). Crop (480,1300) to (1570,3000) at 740 px tall. Compare the light cleaned shaft at (117,313) with the sheltered flank at (413,512). The south crossing borrows the block dimensions. Its exposure to smoke differs.

The colour samples use sRGB converted to CIELAB D65. They include weather and lighting. All walking detail levels shade facade positions in cathedral metres, independent of camera distance. The separate overhead map and the indoor nave use their own materials.

## Material checks

Isolated EGL panels use the exterior GLSL, the three game grain layers and level diffuse lighting. They omit scene shadows, specular light and tone mapping. The south-west comparison uses 0.46 times the diffuse exposure on both test walls. The scale comes from approximately 66, 62 and 53 pixels per metre in the respective photo crops.

Each measured sample excludes two pixels around its edge. In the photographs the sample rectangles follow visible joints by hand. On the panels a second pass writes the per-block identifier instead of colour. The final statistics use area resampling to the reference resolution before conversion to CIELAB. The first spread below is the population standard deviation of individual stone means. The second is the average of the within-stone standard deviations. Irregular edges, perspective and light falling across the photographed blocks contribute to these estimates.

| Area | Photo / panel stones | Mean L* photo / panel | Mean b* photo / panel | Between L* photo / panel | Within L* photo / panel |
|---|---|---|---|---|---|
| Chapel | 69 / 72 | 76.65 / 76.77 | 15.16 / 16.23 | 3.02 / 2.95 | 1.59 / 1.50 |
| West | 63 / 49 | 74.69 / 75.41 | 12.14 / 13.14 | 3.52 / 3.26 | 2.04 / 1.49 |
| South-west | 31 / 32 | 52.54 / 54.68 | 14.68 / 16.32 | 10.21 / 9.84 | 5.42 / 3.30 |

The south-west sample includes the sheltered return and a lighter replacement. Its local range remains wider in the photograph. At the west window the cooler group averages L* 72.3, b* 10.3 in the photograph. Ochre inserts average L* 77.7, b* 18.3. The group steps at stone centres. The west beds use faint mortar. Broad lime smears are confined to the old south-west pier.
