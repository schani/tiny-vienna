# Measured sculpture

Each gzip file is an editable mesh source for the work with the same id. Credits and original scans are linked in the project README. The workshop appends these meshes to any locally built parts such as inscriptions before the standard packing step. Run the usual sculpture bake after editing. The browser needs only the ordinary packed files.

The two consecutive records are the close and distant meshes. Each starts with two little-endian uint32 counts (vertices, indices). Arrays follow in this order.

* Position triples in local metres, signed int16 divided by 4000, front along +Z and up along +Y
* Normal triples, signed int8 divided by 127
* sRGB triples, unsigned bytes
* Triangle indices, zero-based little-endian uint32

Goethe uses the seated bronze, chair, plinth and steps of the Opernring scan. Its pandemic mask obscured the face. The replacement face comes from the Berlin City Museum bust. The eye corners, brow, nose, lips and chin are registered to the unmasked Vienna photographs. A smoothed copy of the bust supplies surface coordinates for transferring the original three-dimensional features into the surrounding forehead, hair and neck. The hand was locally subdivided to recover the grooves between the fingers. Surface colours retain the distribution of oxidation from the scan with reduced baked lighting. The front name and rear dedication are separate geometry in the workshop.
