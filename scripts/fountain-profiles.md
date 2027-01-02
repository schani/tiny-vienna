# Fountain sections at pedestrian height

The reference photographs below are cropped to the copies used for the comparison, at 960 pixels wide. Image coordinates start at top left. Measurements are approximate. The scale anchor is the existing footprint, so the fit checks **proportions** and does not establish an independent survey in metres.

| Source | Foreground lip | Neck | Body | Lower roll | Foot | Visible step noses |
|---|---:|---:|---:|---:|---:|---|
| [Josefsbrunnen, C.Stadler/Bwag, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Wien_-_Josefsbrunnen_am_Graben.JPG) | 998–1011 | 1027 | 1042–1094 | 1119 | 1151 | 1166, 1204, 1244 |
| [Leopoldsbrunnen, Invisigoth67, CC BY-SA 3.0](https://commons.wikimedia.org/wiki/File:Wien_Graben_Leopoldsbrunnen.jpg) | 790–802 | 824 | 839–906 | 944 | 980 | lower steps cropped |
| [Donnerbrunnen, Thomas Ledl, CC BY-SA 3.0 AT](https://commons.wikimedia.org/wiki/File:Wien_Donnerbrunnen_neuer_Markt.JPG) | 430–444 | 458 | 467–520 | 520 | 557 | 575, 615, last below crop |

The three Graben risers together fit at approximately 0.495 m, given a 7.90 m diagonal at ground level and a 1.518 m rim. Keep the existing 0.48 m landing. The corner strips span about 100 px at Josef and 120 px at Leopold, over two adjacent faces. They continue through the rolled moulding and the lip. The black vertical seams lie alongside those strips.

The Neuer Markt front projects toward the viewer. Measure its vertical section at the centre, where the scale is about 148 px/m. The ends look lower as they recede. A 2.65 m radius centred 3.4 m in front of the pedestal gives a roughly 0.63 m landing at the base of the profile. The seat heights must preserve the water freeboard and the contact with the river figures.

## Repeating the projection

Rotate the horizontal coordinates into camera space, with positive z towards the eye. Project each point using u = X + S x / (1 − K z) and v = Y + S (E − y) / (1 − K z). Rounded station parameters for the above crops follow.

| View | Rotation, radians | X | Y | S | K | E |
|---|---:|---:|---:|---:|---:|---:|
| Josef | 0.38122 | 501.74 | 804.58 | 123.22 | .06836 | 2.760 |
| Leopold | 0.51343 | 436.10 | 733.49 | 154.33 | .05975 | 1.812 |
| Donner | 0.00389 | 484.64 | 364.80 | 80.67 | .07498 | 1.943 |

These stations approximate camera shift, ignore lens distortion and use a level image plane. Compare the masonry contours, not the alignment of the statues. The fitted camera elevation is an effective parameter, especially on the cropped Josef photograph.
