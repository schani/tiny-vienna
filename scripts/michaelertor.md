# Michaelerkuppel

Run `node scripts/check_michaelertor.mjs` to build the hall with the exterior roof in place. It checks sightlines through all eight attic lights, the wall between the arches and the junction with the lower vault towards In der Burg. The sizes printed are for all Hofburg passages together, before and after welding the near geometry. They exclude the distant mesh, textures and renderer bookkeeping.

## References

* [Falk2, I09 518 Michaelertrakt, Kuppel, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:I09_518_Michaelertrakt,_Kuppel.jpg) shows the spandrels, barred doors, apses, museum panels, wall lights, net and gallery. The removable red canopy is omitted. The labels follow the signs in the photo, including the reference to the silver collection.
* [Pymouss, Wien – Michaelertor Kuppel 20180511-01, CC BY-SA 4.0](https://commons.wikimedia.org/wiki/File:Wien_-_Michaelertor_Kuppel_20180511-01.jpg) shows the central iron grille, eight shafts, rosette bands, cartouches and fans. On a 1120-pixel copy the shaft mouths span about 99 pixels and the springing radius is about 495 pixels. These are projected dimensions.
* [Styhler-Aydın and Hochreiner, section and survey, figs. 4–5](https://gesellschaft.bautechnikgeschichte.org/wp-content/uploads/2022/02/gbtg_band2_13__styhleraydin-hochreiner.pdf) and [Beyond Arts, Michaelerkuppel](https://beyondarts.at/app/bhoe/hofburg-wien/michaelertrakt/michaelerkuppel/) describe the double shell and the height of the crown. The interior rises to about 35 m. The lower vault profile, shaft depths, stucco and rail details are estimates from the photographs. The upper lighting space is represented by diffuse glazing beyond the shafts. Daylight and lamp bounce are analytic approximations.

## Walk cameras

Spring, clear sky. Angles in radians, using the walk camera's YXZ order. Use 15 and 23 hours, and 19 for a twilight comparison.

| View | x | z | Azimuth | Tilt |
| --- | ---: | ---: | ---: | ---: |
| Crown at maximum walk tilt | -295.573 | -168.944 | 2.36355 | 1.45 |
| Museum portal from across the hall | -291.299 | -164.733 | 0.79275 | 0.58 |
| From Michaelerplatz | -287.150 | -177.491 | 2.36355 | 0.322 |
| From In der Burg | -303.996 | -160.396 | 5.50514 | 0.322 |
| From the side portal | -300.915 | -174.208 | 3.93435 | 0.30 |
