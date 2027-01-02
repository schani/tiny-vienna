# Bare masonry at walking distance

Run `scripts/stone/check.sh` from the checkout root. Supply a directory of
Commons originals named `big74.jpg` etc. to repeat the photo comparison.
The script needs Node 20+, Mesa EGL/GLES3, glslangValidator and Python with
OpenCV, numpy and Pillow. Set `PYTHON` to select a virtual environment.

## Scale and observations

The reference strips lie beside four reliefs. Divide the width of each
relief in pixels by its modelled width (971, 868, 1123 and 754 mm) to
estimate pixels per mm. For the two other views use the same skull
spacing as in 75. Perspective and the depth of the relief make these
estimates. The two auxiliary crops include a less porous repaired area
and the older, darkened stone. Photographs are for measurement only.

| File on Wikimedia Commons | px/mm | median apparent pore diameter, mm | median joint core width, mm | median adjacent course difference, L* |
|---|---:|---:|---:|---:|
| [74](https://commons.wikimedia.org/wiki/File:Wien,_der_Stephansdom,_Epitaph_mit_Relief_der_Auferstehung_Christi.jpg) | 1.82 | 2.32 | 3.29 | 4.73 |
| [75](https://commons.wikimedia.org/wiki/File:Wien,_der_Stephansdom,_Epitaph-1.jpg) | 1.96 | 1.82 | 2.05 | 9.02 |
| [76](https://commons.wikimedia.org/wiki/File:Wien,_der_Stephansdom,_Epitaph-2.jpg) | 2.09 | 1.62 | 2.87 | 3.46 |
| [77](https://commons.wikimedia.org/wiki/File:Wien,_der_Stephansdom,_Epitaph-3.jpg) | 2.13 | 1.68 | 1.88 | 2.87 |
| [11](https://commons.wikimedia.org/wiki/File:An_Epitaph_outside_St._Stephen's_Cathedral,_Vienna_P1200938.JPG) | 2.26 | 1.41 | 3.99 | 3.83 |
| [68](https://commons.wikimedia.org/wiki/File:Stephansdom-Vienna-O5-00.jpg) | 0.36 | unresolved | unresolved | 1.12 |

Dark components more than 9 L* below a 2 mm Gaussian mean give the
equivalent disc diameters. Joint widths are full widths at half the
local dip. Some samples cross cast shadows and metalwork, especially
75. The apparent widths include shadows and camera processing.

The probe uses the actual façade material on a plane and an analytic
338 mm radius shaft at the cathedral's west end. Lighting is a fixed
approximation. At a 1220 px focal length and 1, 3 and 12 m the standard
deviation of L* after subtracting a 1.8 px Gaussian mean was respectively
1.84–5.98, 2.29–6.47 and 2.16–4.67 across area-filtered photo crops.
The stripe test isolates rain on the cylinder and takes the standard
deviation of adjacent column means after differencing. The former
tangent projection measured 10.26 L*.

## Coverage

The inventory reads individual material tags in the landmark kits.
Only tagged members receive the new stone shading. Plaster, sheet metal, glass and mapped marble skip the bare
masonry branch. Named granite surfaces use the granite scan. Sandstone
uses directional grain. Conglomerate and rubble have separate height
fields packed in a shared array layer. Sources for the scans are in
`src/render/scans.json`. Unknown walls retain their existing surface.

## Material scale

Reproduce the bed, pore and colour measurements with
`python3 -I scripts/stone/courses.py /path/to/photos`. For a separate check
of grain scale, the 2021 EuroLithos sheets show measured samples of
[Mauthausen granite](https://repository.europe-geology.eu/egdidocs/eurolithos/mauthausen.pdf),
[St Margarethen calcarenite](https://repository.europe-geology.eu/egdidocs/eurolithos/st_margarethen.pdf)
and [Golling conglomerate](https://repository.europe-geology.eu/egdidocs/eurolithos/golling.pdf).
The bars are approximately 4, 3 and 5 cm. The fields span about 113, 86
and 150 mm respectively. The publication date dates the sheets. No camera
date was assumed.

The granite's dark connected components (lowest 12% of local lightness
after removing broad gradients, areas over 9 pixels) have an area-weighted
median equivalent diameter of 0.81 mm. The metre-wide granite scan gives
8.75 mm by the same procedure. These are visible dark flecks, not the
diameters of entire irregular crystals. The revised scan blends three rotated fields of 102–172
mm with independent offsets. On the photo the standard deviation after area reduction to
the test camera's pixel pitch is 6.94, 2.20 and 0.61 L* at 0.5, 3 and
12 m. At the Planungshaus the 0.86 m shaft in the model provides a
second scale for the conglomerate. A 380-pixel test tile at 1220 pixel
focal length spans 0.934 m at 3 m and 3.738 m at 12 m.

The wall shader uses scan detail from the project's existing texture
arrays. The sheets and site photos do not ship with the material.

## Colour checks

Neutralise each photograph by multiplying the channels by the mean of
the neutral sample divided by its RGB components. Median CIELAB a* and
b* of the stone, with the corresponding 3 m material probe in parentheses,
are as follows. The exposure of the isolated probe differs from the site.

- Zacherlhaus, pal-3.jpg, grey 223/224/222, +0.27 +1.55 (+0.19 +1.88).
- Schottentor, 22d8e631.jpg, sign 233/231/209, +2.33 +21.66 (+2.47 +23.31).
- Bundeskanzleramt_SO_Seite.jpg, grey 146/144/146, +1.02 +8.69
  (+0.81 +9.36). The sample covers the tan ground-floor window surrounds,
  below the pale upper storey.

The granite check measures the largest positive autocorrelation of
high-pass L* on both axes from 22 mm to 8 m. It uses a 1220 px focal
length and 3 m range and corrects each lag for its actual overlap.
The same check on both aggregate scales at 12 m excludes the first
five pixels (49 mm) so that a large pebble does not correlate with itself.
The check measures both axes and excludes the physical slab joints.

## Mortar and exposed aggregate

Four strips on the sunlit side of the [Ruprechtskirche, 16 April
2016](https://www.flickr.com/photos/22822922@N00/28106686355) by Dr Korom
(CC BY-SA 2.0, ce91680f.jpg) give median L* 49.6–55.8, a* 3.34–3.69,
b* 11.3–12.9. The areas as fractions of the frame (left, top, right,
bottom) are (0.067, 0.733, 0.117, 0.790), (0.106, 0.844, 0.221, 0.881),
(0.33, 0.754, 0.419, 0.805) and (0.217, 0.733, 0.246, 0.797).
For colour, average two exposures after applying the neutral correction
above. The grey belfry render in ce91680f (RGB 117.5, 111, 103.5)
gives corrected wall Lab 52.00, 1.53, 6.86. The grey door in
52991fc8 (RGB 29, 29, 29) gives 32.87, −0.41, 9.28. These are local
grey estimates. The mean is 42.44, 0.56, 8.07. The 3 m isolated probe
gives 43.38, 0.80, 8.45. The other views (2821cb84, b165bc01) show the
thickness of the plaster and the bare stones at the door.

To regenerate the packed layer, run the following commands from the
checkout with numpy, scipy and Pillow. Each half of the layer carries
its own luminance, two slopes and height. The baked field covers 6 m
at the church, 1.02 m at the Planungshaus and 0.55 m at Schottentor.

```sh
python -I scripts/stone/relief.py "$TMPDIR" /path/to/basisu rubble
python -I scripts/stone/relief.py "$TMPDIR" /path/to/basisu pebbles
```

The height check operates after transcoding to RGBA. The central 96%
of the rubble spans 24.5 mm. On the coarse aggregate, connected areas
above the cement have median and 99th percentile equivalent diameters
of 3.2 and 31.6 mm. The stair joints continue the existing 8 mm hall
joints, with 4 mm of visible recess.
