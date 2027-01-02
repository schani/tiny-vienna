# Schmetterlinghaus measurements

References are the [official virtual tour](https://360.schmetterlinghaus.at/)
and its [scene graph](https://360.schmetterlinghaus.at/vtour/tour.xml).
Only bearings, dimensions and colour estimates enter the model. No tour
images or extracts are used as materials.

The on-foot sequence is Wasserfall, Puppenkasten, Bananenpflanze, Infotafel,
Baumbrücke, Übersicht (nodes 2 through 7 after the city and garden views).
The curved glass is on the garden side. In Wasserfall the glass is on the
left and the rock on the right when looking along the path to Puppenkasten.
The upper crossing opens into a split artificial trunk. In Baumbrücke the
arched opening is left of the camera, the masonry wall right of it. The
rear wall meets the high glass at a deep white cornice.

## Registration

For a 768-pixel cube face, a point (u,v) gives the ray
((u−384)/384, 1, (384−v)/384) in right, forward, up axes. Rotate right by
0, 90, 180 or 270 degrees for the four faces. Matching high-contrast
corners from the two upper panoramas with SIFT and fitting the translation
and relative yaw by minimising the scalar triple product of the rays and
baseline gives −66.03 degrees relative yaw, baseline azimuth 12.22 degrees
and relative camera rise −0.025 baseline. The tour arrow to Übersicht
is at 12.066 degrees. The return marker is 7 degrees off the reverse ray.
Angles below are in degrees, elevations positive up. Positions relative
to Baumbrücke are in units of the unknown baseline.

| Baumbrücke az/el | Übersicht az/el | right | forward | up |
| --- | --- | ---: | ---: | ---: |
| −63.75,24.02 | −27.64,24.49 | −1.730 | .853 | .859 |
| −63.20,23.62 | −27.12,24.22 | −1.725 | .871 | .845 |
| −62.74,23.91 | −26.61,24.61 | −1.724 | .889 | .860 |
| −50.30,22.41 | −12.48,25.75 | −1.628 | 1.351 | .872 |
| −173.26,26.95 | −105.76,22.32 | −.451 | −3.81 | 1.95 |
| −173.96,25.31 | −106.35,20.82 | −.392 | −3.70 | 1.76 |

The near glass cluster and the rib spacing suggest a baseline of about
one 4.33 m bay. The upper bridge is about 3 m above the ground walk.
The position along the 36 m wing, actual amount of overlap between the
two rough tree mouths, rear stair runs, ticket desk and shop positions
are estimates. The other pairs do not give enough reliable point matches
for a full six-camera reconstruction. The lower path is dimensioned for
the clearances in the visible openings, with step and handrail dimensions
for scale. Do not use the scene-change markers alone as survey points.

The level 6f cube looks along the roof. To keep the broken crown to
the left of the front face as in 6l, the current station is (−50.27,
5.59, −5.92), 1.69 m above the deck and facing (−3.9126, 0, .8316).
The second upper station moved by the same translation. In 5l, two
courses of roughly 54 cm square paving with gravel shoulders give a
total estimated walk width of 1.50 m. The clearance against the rock
below the footbridge is 1.32 m before displacement.

## Baking

Run the commands at the top of pack.mjs from the root. The distance
field uses smoothly joined trunk, buttress, arch, waterfall ledge and bank
volumes. Holes for both walks are cut out of the union. The sampling grid
is 20 mm close to the walks and 49–55 mm at the back, crown and ends.
A shared surface net is simplified with colour error, its normals averaged
before partitioning into 16-bit patches, then encoded with meshoptimizer.
The origin is local (−52.5, 0, −3.85), scale 3500 units/m. Per patch a
little-endian header has six uint32 values (vertex and index counts,
then four byte lengths). Encoded blocks are XYZ0 int16, normal XYZ0
signed-normalised bytes, linear RGB0 unsigned-normalised bytes, and indices.

[Hours](https://www.schmetterlinghaus.at/en-gb/hours) and
[admission](https://www.schmetterlinghaus.at/en-gb/prices) supply the
visitor schedule and text of the price board.

## Under the bridge

Node 2 was projected on the 768 × 768 cube with a 384 px focal length.
Camera estimate (−51.04, 2.47, −6.08), facing (−3.96, 0, .23), is
registered to the two sides of the approach to the bridge. The right
face of the cube looks into the recess. The 2r reveal runs approximately
from column 190 to 435 with the point of the arch at row 280. The fin in
2f starts near column 390 at row 740, the water spills just left of it
around column 267. The sloping log crosses the top edge near column 260.
These are angular constraints. Absolute depth cannot be recovered from a
single cube, so the resulting shape is approximate.

Reflectance estimates use average sRGB of small reference areas under
different illumination. 2r, (510,458) size 170 × 160, rock in shade
(117,84,58). 6b, (580,136) size 115 × 220, lit bark (153,115,87).
2f, (397,642) size 90 × 66, damp path (88,63,52). 2f, (100,566) size
124 × 100, stream and lettuce in sun (129,122,75). The mesh stores
linear colours with height-dependent darkening towards the pool. Moss
is gated by the upward derivative of the surface field.

## Relief and material

The rock uses [Rock Face 03](https://polyhaven.com/a/rock_face_03), photographed
by Dario Barresi and processed by Rico Cilliers, a 2.70 m square. The willow
uses [Bark Willow](https://polyhaven.com/a/bark_willow), photographed by
Dimitrios Savva and processed by Dario Barresi, a 1.00 m square. Both are
[CC0](https://polyhaven.com/license). No tour photograph is shipped.

Run `bash scripts/conservatory/scans.sh /tmp` before the commands in
[pack.mjs](pack.mjs). This produces the two stacked normal and luminance
layers in public/data/surfaces/grotto.jpg and a pair of 256-square height
fields followed by two RGB diffuse maps of the same resolution in /tmp/scans.raw. Relief displaces the smooth mass along its
distance gradient before meshing. Each face contributes with the fourth
power of its normal component. The vertex colour's unused fourth byte
selects between rock and wood. The 1K detail maps blend in the local tangent plane. On the upright
trunks a shear aligns the diagonal willow fibres with the stem. The fallen
log and the diagonal bole have separate frames. The two layers occupy
a single sampler, loaded and released with the room.


## Upper landing and nursery

The front and right faces of Baumbrücke (6f and 6r) locate the planting
pockets either side of the rock return, the cream panelled cove and the
square light on the wall. The parapet rises roughly a metre above the
3.90 m deck. Keep the complete return in the meshing volume, including
the crest above 4.65 m. The nursery (3r) shows a warm horizontal light
over the rows of pupae. Its German caption is explanatory copy written for
this model. The bark loss and torn fibres follow the standing tree in 3f.

## Puppenkasten registration

The outgoing tour bearings to the banana and the waterfall are +43.382°
and −140.360°. Their near-opposition places the camera between them.
The lower path leads toward increasing local X from the waterfall. Looking
along it to the banana from (−43.43, −6.75) gives a heading near −8°
from +X toward +Z. The centre of 3f is therefore about +35°, and 3r
about −55°. This puts the case on the right and a torn standing bole on
the garden side at (−41.75, −4.91). The main crossing is behind the
camera, too far away to be this bole. These are estimated positions.
