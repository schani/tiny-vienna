# Measured sculpture

Each gzip file is an editable mesh source for the work with the same id. Credits and original scans are linked in the project README. The workshop appends these meshes to any locally built parts such as inscriptions before the standard packing step. Run the usual sculpture bake after editing. The browser needs only the ordinary packed files.

The two consecutive records are the close and distant meshes. Each starts with two little-endian uint32 counts (vertices, indices). Arrays follow in this order.

* Position triples in local metres, signed int16 divided by 4000, front along +Z and up along +Y
* Normal triples, signed int8 divided by 127
* sRGB triples, unsigned bytes
* Triangle indices, zero-based little-endian uint32

Goethe uses the seated bronze, chair, plinth and steps of the Opernring scan. Its pandemic mask obscured the face. The replacement face comes from the Berlin City Museum bust. The eye corners, brow, nose, lips and chin are registered to the unmasked Vienna photographs. A smoothed copy of the bust supplies surface coordinates for transferring the original three-dimensional features into the surrounding forehead, hair and neck. The hand was locally subdivided to recover the grooves between the fingers. Surface colours retain the distribution of oxidation from the scan with reduced baked lighting. The front name and rear dedication are separate geometry in the workshop.

For the light stone at the Stadtpark, sample the original colours onto the simplified surface. Divide the luminance by the estimated sky exposure, accumulate that and the sample count separately in a 45 mm grid and blur both grids with a 75 mm standard deviation. Divide the blurred sums by the blurred counts before sampling back onto the mesh. This retains broad colour changes over roughly 18 cm without carrying the speckles of the photographs into shaded stone. Fit the median colour of each stone to the corresponding part of the reference photograph. The city shader supplies fine grain. The Strauss steps, troughs, garden and the Schubert inscription and lower steps are built separately.

The 18 dom-heilige meshes are small, untextured copies of the matching casts in public/data/scans. Authors, licences and source links are in public/data/scans/credits.json under the final part of each name. Weld the finest clusters by position, centre in plan, put the feet at zero, scale to 1.86 m and simplify to 5,200 and 650 triangles. The exterior uses the full casts when the detailed cathedral loads. Positions in stephansdom-heilige.ts follow dom-out and geometry/dom/saints.ts.

For the two deacons beneath the west gallery, the pose, folds of the dalmatics, book, stones, gridiron and palm follow [Viennpixelart's photograph of the west front](https://commons.wikimedia.org/wiki/File:St.Stephan_Westfront--Laurentius-Stephanus-Michael.jpg) (CC0). The heads and open hands come from casts in the [Royal Cast Collection, Statens Museum for Kunst](https://commons.wikimedia.org/wiki/Category:3D_models_from_Statens_Museum_for_Kunst) released into the public domain. Lawrence uses Francis of Assisi (KAS1959), Stephen the young cleric (KAS442). Open hands are cropped and posed from John the Baptist (KAS446). The grip on the gridiron is mirrored and cropped from [Hl. Florian, www.noe-3d.at](https://doi.org/10.5281/zenodo.21370278) (CC BY 4.0).
