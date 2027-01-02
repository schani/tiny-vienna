# West front of St Stephen’s

## South of the Riesentor

The placement follows [Georges Jansoone’s view of the whole bay](https://commons.wikimedia.org/wiki/File:Wien.Stephansdom05.jpg) (CC BY 2.5) and [Rs1421’s view of the O5 mark](https://commons.wikimedia.org/wiki/File:Stephansdom-Vienna-O5-00.jpg) (CC BY-SA 3.0). The central engaged shaft separates the pairs. Heights follow the plinth and the width between the shafts. Dimensions and the hidden returns of mouldings are estimates.

## Credits for the reliefs

[Dguendel](https://commons.wikimedia.org/wiki/User:Dguendel), October 2024, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), via Wikimedia Commons.

* [Resurrection with kneeling figures](https://commons.wikimedia.org/wiki/File:Wien,_der_Stephansdom,_Epitaph_mit_Relief_der_Auferstehung_Christi.jpg), cast 74
* [Crucifixion and two skulls](https://commons.wikimedia.org/wiki/File:Wien,_der_Stephansdom,_Epitaph-1.jpg), cast 75
* [Red stone with three roses](https://commons.wikimedia.org/wiki/File:Wien,_der_Stephansdom,_Epitaph-2.jpg), cast 76
* [Ledger with a hanging scroll](https://commons.wikimedia.org/wiki/File:Wien,_der_Stephansdom,_Epitaph-3.jpg), cast 77

The photos were rectified and balanced against neighbouring sandstone. Depth Anything 3 supplied the broad shapes. Shading gradients integrated at two scales add the incision and carving. The shapes, masks, diffuse colours and gradients are adaptations. The hidden returns, sheet folds, cramps and absolute relief depth are estimates. The two alternative photographs of 75 had insufficient parallax to resolve these cuts. The lettering retains the wear of each original, including passages now illegible.

The bake reads the compressed reliefs under sculpture/memorials. Each contains three little-endian 32-bit counts (vertices, triangles and open edges), signed 16-bit XYZ in units of 1/30000 metre, sRGB bytes per vertex, then triangle and boundary indices as unsigned 16-bit integers. The linear detail sheet holds residual slopes in image axes and a relative albedo. It fades to vertex colour as the viewer moves away.

The four reliefs south of the Riesentor share one 4080 × 2184 sheet. The north and chapel sheets measure 2880 × 2880 and 4080 × 2184. Only the nearest sheet is bound, with a fade between it and the mesh colours. Approaching from outside starts the request at 27 metres. Leaving the bay by more than 32 metres frees it. The inner rectangles of each strip preserve the photographs’ denser sampling across the lettering. The shader applies the inverse of this change of scale to the texture gradients. The relief slopes themselves remain in physical units.

Alpha measures how far the surface lies below its neighbours at three radii (about 1.4, 3.4 and 7.2 mm), corrected for slope. A local dark stain in the source strengthens this signal within the writing. It reduces the diffuse reflectance and sky light in narrow cuts even when direct sunlight misses the wall. The carved faces bypass the larger screen-space rounding used for ordinary masonry. Their own bevels and returns are part of the mesh.

The O5 mark follows the Rs1421 view above. The grooves are recessed 4 mm into the face of the block. The four fasteners set the plane of the protective glass. Its thickness and offsets are estimates.

The west-bay sandstone in each source gives the neutral reference for the frames. The applied colour excludes the cool cast from skylight, the dark shadow inside the folded covers and the net across the attic of 76. The rounded feature above the head of 75 is the fluted shell visible in the source photograph. The lower console on 74 turns back towards the wall over its last 48 mm. The bake closes each back before simplifying the independent cluster meshes.

No verified complete transcription was found for the worn red panel on 76. The [Austrian Academy of Sciences catalogue project](https://www.oeaw.ac.at/en/imafo/forschung/editionsunternehmen-quellenforschungmir/deutsche-inschriften-wien/projekte/edition/stephansdom) describes the first volume as running to 1520. The model retains the photographed incisions.

## North of the Riesentor and the Eligius chapel

The [west elevation by Bwag](https://commons.wikimedia.org/wiki/File:Wien_-_Stephansdom_(3).JPG) establishes the order of the monuments. The two smaller ledgers belong below and left of the Holdt relief and directly below the Crucifixion on the chapel. In the north bay the Crucifixion and lunette remain a separate sculpture. The surround has two recessed beds and a lower register with the kneeling donors.

The following photographs on Wikimedia Commons were rectified, balanced against adjacent masonry and converted to relief geometry and detail maps. Absolute depths and unseen edges are estimates. The larger stones use 15,000 units per metre in their source meshes. The four original casts use 30,000.

* [Epitaph_1_Stefansdom_Vienna.jpg](https://commons.wikimedia.org/wiki/File:Epitaph_1_Stefansdom_Vienna.jpg), Jebulon, CC0, cast 16.
* [Holdt surround and small ledger](https://commons.wikimedia.org/wiki/File:Stephansdom_Wien,_außen.jpg), High Contrast, [CC BY 3.0 DE](https://creativecommons.org/licenses/by/3.0/de/), casts 66 and 166
* [Crowned memorial](https://commons.wikimedia.org/wiki/File:Wien,_der_Stephansdom,_Epitaph-4.jpg), [skulls](https://commons.wikimedia.org/wiki/File:Wien,_der_Stephansdom,_Epitaph-5.jpg), [Crucifixion](https://commons.wikimedia.org/wiki/File:Wien,_der_Stephansdom,_Epitaph-6.jpg), [double arms](https://commons.wikimedia.org/wiki/File:Wien,_der_Stephansdom,_Epitaph-7.jpg), Dguendel, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), casts 78–81
* [Chapel row with lower ledger](https://commons.wikimedia.org/wiki/File:Austria_Vienna_2022-37.jpg), © Scotch Mist / Wikimedia Commons, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The adapted ledger 180, its cluster data and the combined Eligius detail texture are distributed under that same licence.
