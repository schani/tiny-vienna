# Covered pedestrian routes in the Innere Stadt

The line survey counts consecutive pairs of nodes, so one short walk can
produce many stops. In the local OpenStreetMap extract, 125 of the 156
building_passage segments stopped the walker on 5234fcbf. Of these, 113 hit
a blocked cell, nine caught a shoulder, and three hit a post. The broad
category also includes vehicle drives and a disused railway.

The district survey now finds 28 stops (13 blocked cells, eight shoulder
contacts, seven posts). Nine of those have a parallel line through the same
way. The walking graph went from 1,275 to 1,109 stops in 12,326 segments.
The 933 stops before the street furniture survey omitted collisions with
signals, bins and post boxes. See the [access ledger](survey.md).
The separate steps survey fell from 93 to 67 of 261. Both improvements
include registering the station entrances in the test as the page does. Do not infer opening hours
or public access from a clear ray.

## Visual review before opening

Rows are closed by default. Only `"approved": true` activates a passage.
The two arms of a divided route are separate decisions. Compare both
mouths, the return through the court and the inside of the passage with
the photographed building. Run the mesh survey in the same configuration
as the candidate pictures. A ray down the centre misses clipped awnings.

```
node scripts/check_gates.mjs
node scripts/check_through_ways.mjs /tmp/passage-mesh
node scripts/check_portal_mouths.mjs /tmp/passage-mesh
node scripts/check_walks.mjs
```

The last mesh test clips shop triangles to the doorway and checks for
obstructions from the pavement to the springing across the clear width.
It also compares the jambs to the surveyed front plans for Stephansplatz
4, 5 and 6. The other houses still need a visual check of the surround.
The mesh collector only includes houses named in the active rows.
`scripts/unapproved_stops.json` records the mapped segments blocked by
each unreviewed row. Approval restores the stricter route checks.

| Building | Reference and modelling detail |
| --- | --- |
| Deutschordenshaus | [Singerstraße doorway](https://commons.wikimedia.org/wiki/File:Deutschordenshaus_4_.JPG), [court entrance](https://commons.wikimedia.org/wiki/File:Deutschordenshaus_Wien_2012_Durchgang_1.jpg) and [cross arch](https://commons.wikimedia.org/wiki/File:Deutschordenshaus_Wien_2012_Durchgang_3.jpg). The measured plan gives the length and direction. The vault rise, spacing of the arches and lantern heights are estimates. |
| Domherrenhof | [Stephansplatz 5](https://commons.wikimedia.org/wiki/File:Domherrenhof_Stephansplatz_5.jpg). The opening must fit inside the pilasters and below the lunette of the modelled brown stone gate. |
| Zwettlhof | [Stephansplatz 6](https://commons.wikimedia.org/wiki/File:Zwettlerhof_Wien_Stephansplatz_6.jpg). The timber transoms and two intervening glazed bays determine the clear width and height. The flat soffit behind the transom is an estimate. |

## Geometry and sources

The osm field of throughWays.json identifies the way in scripts/raw_osm_wide.xml
([OpenStreetMap contributors](https://www.openstreetmap.org/copyright)).
Coordinates in metres follow the city projection. The list names each wall
that needs cutting, in some cases as many as six cadastral records. The
first record owns the floor and vault. Short adjoining ways share a hall
at Blutgasse (236048408), the Deutschordenshaus (345833024), the
Van-Swieten-Hof (598081478) and Palais Harrach (1008707154 and 1008707155).
The Kurrentgasse way is split on either side of the yard. At Ferstel the
two axes meet the open sides of the existing six-sided court.

The openings, columns, doors and lamps are approximate reconstructions.
Widths are estimates from the front and plan, not a clearance survey. The
model represents daytime access. It does not switch gates by hour or
recreate individual risers in the short stepped portions. Where no usable
interior view was found, a shared plaster vault, stone plinth and open
leaves stand in for the unrecorded finish. The glazed ceilings approximate
the photographed roof type at passage scale.

| Place | Evidence used |
|---|---|
| Freyung to Herrengasse | [Ferstel passage ribs](https://commons.wikimedia.org/wiki/File:Wien_-_Ferstelpassage_20180511.jpg), [fountain court](https://commons.wikimedia.org/wiki/File:Ferstel_Passage_-_panoramio.jpg), [addresses and access](https://palaisevents.at/palais-ferstel/) |
| Palais Harrach | [Freyung front](https://commons.wikimedia.org/wiki/File:Wien-Palais-Harrach-2.jpg) and existing surveyed courts |
| Blutgasse and Fähnrichhof | [white barrel](https://commons.wikimedia.org/wiki/File:Wien_Blutgasse_-_Durchgang.jpg), [permission notice](https://commons.wikimedia.org/wiki/File:Wien_Blutgasse_-_Durchgang_Schild.jpg) |
| Deutschordenshaus | [doorway](https://commons.wikimedia.org/wiki/File:Deutschordenshaus_Wien_2012_Durchgang_1.jpg), [springing](https://commons.wikimedia.org/wiki/File:Deutschordenshaus_Wien_2012_Durchgang_3.jpg) |
| Heiligenkreuzerhof | [Durchgang](https://commons.wikimedia.org/wiki/File:Heiligenkreuzerhof_Durchgang_Wien_1010.JPG), [Grashofgasse entrance](https://commons.wikimedia.org/wiki/File:Wien_Heiligenkreuzerhof_Eingang_Grashofgasse.jpg) |
| Rotgasse | [Van-Swieten-Hof roof](https://commons.wikimedia.org/wiki/File:Van-Swieten-Hof_-_passage.jpg) |
| Tuchlaubenhof | [glazed passage](https://commons.wikimedia.org/wiki/File:Tuchlaubenhof,_Tuchlauben_7,_7a_Wien_1.JPG) |
| Stallburg | [Josefsplatz](https://commons.wikimedia.org/wiki/File:Stallburg.Josefsplatz.jpg), [public passage and restricted stable yard](https://www.visitingvienna.com/sights/stallburg/) |
| Augustinertrakt | [Josefsplatz](https://commons.wikimedia.org/wiki/File:Wien_-_Josefplatz_-_View_SE_along_Hofburg_%27Hofbibliothek%27_towards_Hofburg_%27Augustinertrakt%27.jpg) |
| Schottenstift | [Freyung](https://commons.wikimedia.org/wiki/File:Wien_Freyung_Schottenstift.jpg) and the landmark's photo ledger |
| Altes Rathaus | [street entrance](https://commons.wikimedia.org/wiki/File:Wien_Altes_Rathaus.jpg) and the model's survey |
| Schönlaterngasse | [street](https://commons.wikimedia.org/wiki/File:Wien_01_Sch%C3%B6nlaterngasse_a.jpg) |
| Ballgasse | [street](https://commons.wikimedia.org/wiki/File:Ballgasse_15.JPG) |

The [city walk](https://www.wien.gv.at/kultur/spaziergang-innenhoefe)
and [Durchhäuser list](https://de.wikipedia.org/wiki/Liste_von_Durchh%C3%A4usern_in_Wien)
are additional leads. A street photograph only records the outside.

## Remaining stops by OSM way

- Six centre lines meet fixed posts on 348491117, 349498511, 353893663
  and 353893669. The two stops on 326630559 are at a kink in the
  Redoutensaaltrakt. All eight have a free line 50 cm to one side.
- 1230785498 stops at the grille into the stable yard. The transverse
  link to the public longitudinal passage is open.
- The [Jesuitenkolleg passage](https://commons.wikimedia.org/wiki/File:Passage_in_Vienna_(8442113070).jpg)
  (345901893) had walls at both ends. The new cut also clears the footprint
  margins. At the [Dominikanerhof](https://de.wikipedia.org/wiki/B%C3%A4ckerstra%C3%9Fe_(Wien))
  (104939933) a pane faced a blind rear wall. The surveyed front and rear
  walls now span the street under a flat soffit. The opening width is an
  estimate from the two piers. The centre still meets a removable bollard.
- 1266588975 and 1266588977 have single lifting beams at the barrier nodes
  in the OSM extract. The gates in the other Hanuschhof drive (1266588981)
  and Gonzagagasse (1332595791) are inferred from the private vehicle tags.
  Their type, position and finish are estimates. The walking and mesh checks
  test both open approaches as well as the closure.
- In the Burgtheater drive (360818417) the mapped Vestibül summer tables
  occupy the passage. The winter test walks the full length.
- 1592988940 is a disused railway. 326831105,
  1226011514, 1226011519, 725981449 and 264671201 are service routes.
  Vehicle restrictions alone do not establish foot restrictions. These
  need individual access checks. The three surveyed Melkerhof arches
  are now exercised independently of the offset mapped centre lines.
- 558833257 now follows the drive over the two Kursalon ramps. The
  two stops on 562528793 cleared after opening the KHM delivery portal.
- 253360113 meets the modelled rear door in the museum vestibule.
  388375555 ends inside Palais Hardegg with no onward way at its last
  node. 424683642 crosses two custom Hofburg wings. None of
  these has been certified as an open through route.

## Regression checks

Run `node scripts/check_gates.mjs --list` for the raster, including a
bidirectional walk of each hall with a single lateral offset for the
whole walk. Run `node scripts/check_through_ways.mjs /tmp/halls` to
collect the rendered houses and landmarks, compile the ray kernel, and
check the floor, roof, clear width, headroom and stable grille. Use
`--reuse` only when the staged geometry has not changed. These probes
sample the centre and both shoulders. They do not test street furniture
geometry or replace a first-person inspection of the finished entrances.

## Stairs

`node scripts/check_gates.mjs --list` prints every stopped way and node,
the type of walk surface and any clear line up to a metre to one side.
`node scripts/check_stairwells.mjs` separately walks the station entrances.
`node scripts/build_statue_feet.mjs --check` compares the collision outlines
with the current close meshes.

Of 261 raw segments, 40 overlap a station entrance and three other
segments are explicitly indoor. A station way can run along a central
rail or below the street. The 28 straight stops there coexist with 104
completed station walks. Of 218 remaining segments, 182 pass directly,
14 have a clear parallel line and 22 need individual inspection.

The additional route checks exercise turns, height changes and both
directions, keeping the walker's position through each turn. They cover
the four Neue Burg flights, both Palmenhaus staircases by the fountain,
the Hohe Brücke stair, the west door of Maria am Gestade, Schottengasse,
Mölker Steig, the Stadtpark fountain and the Albertina. The Stadtpark
test checks clearance around the curved basin only. References include
the [Albertina stair](https://commons.wikimedia.org/wiki/File:Wien_Albertina_Treppe.jpg),
the [Schottengasse approach](https://www.eichinger.ch/eichifamilyhom/Reisen/Wien/Stadtmauer.htm),
the [Mölker Steig](https://commons.wikimedia.org/wiki/File:Wien_01_M%C3%B6lker_Steig_a.jpg)
and the west portal photographs listed in the church model.

At [Blutgasse 3](https://commons.wikimedia.org/wiki/File:Blutgasse_3_Wien_Innere_Stadt_%281.Hof%29.jpg)
the nine steps of OSM 345867064 meet 345867052 at a right angle. The
return wall is 52 cm from the turn, close enough for the walking grid
to block it. The treads and gallery share a precise walking surface
aligned to the paving heights at each end. Riser spacing and ironwork
are estimates. The route ends in front of the yard wall.

The remaining 22 stops without a close parallel line fall into these groups.

- 28928257, 28928261, 96144851 and 107740161 cross the Neue Burg
  terrace away from the axes of the actual flights.
- 260383376, 324559720 and 324559722 are upper Burgtor ways.
  692222413, 692222416, 692222417 and 704873865 run within the university.
  Do not clear these building footprints to obtain a lower count.
- 616371582 crosses the Hohe Brücke decks. The walking test starts on
  Tiefer Graben and follows the actual flight through the opening.
- 133677637, 952560457, 1106013637, 1106013639 and 1539892168 run beside
  water, walls or bridge decks. The last part of 1106013639 has a chain.
- 91858420 is an escalator, 566225271 a side
  approach to the Burggarten terrace, 1172113411 an underground garage
  entrance, 1280011214 a doorstep and 1577511714 the Goethe plinth.
  These sites still need reconciliation with the survey.

### Wollzeile 4, row 19

[Looking through the passage toward the Dom Museum](https://commons.wikimedia.org/wiki/File:20230420.Ansichten_von_Wien.-031.jpg)
shows the inset panels across the soffits, pale relief around each
pendant and the continuous dark timber cornice. The street lettering
runs up the jambs. The radius, pendant drops and display depths are
estimated from the image. The cabinets use the [Schönbichler shop
bake](../../../interiors/schoenbichler/sources.md) and foreground
caddies. The dark lacquer, narrow gold bands and pale labels follow the
shop’s [counter](https://schoenbichler.at/cdn/shop/files/IMG_5527.jpg)
and [green tins](https://schoenbichler.at/cdn/shop/files/IMG_5574.jpg).
The arrangement of tea varieties on the shelves is inferred.
The polished floor uses an analytic reflection of the pendant
and window positions. It does not render a second view of the street.

### Deutschordenshaus, rows 12–14

The [Singerstraße 7 portal](https://commons.wikimedia.org/wiki/File:Deutschordenshaus_Singerstra%C3%9Fe_7_Portal_(2).JPG)
and [the view through the carved doors](https://commons.wikimedia.org/wiki/File:Deutschordenshaus_(4).JPG)
show the rustication, wheel guards, number and shield. The right-hand
shop must clear the plaque as well as the arch. The doorway check includes
its full width. The [glazed timber gallery](https://commons.wikimedia.org/wiki/File:Deutsches_Haus_Wien_Innenhof_stitched_u_2009_PD.jpg)
stands on brackets above the court windows.

[Looking into the courtyard link](https://commons.wikimedia.org/wiki/File:Deutschordenshaus_Wien_2012_Durchgang_1.jpg)
and [looking out from below its vault](https://commons.wikimedia.org/wiki/File:Deutschordenshaus_Wien_2012_Durchgang_3.jpg)
show stone returns, setts, climbers and a trellis across the second court.
The placement of the stems, seasonal leaf coverage and depth of each
vault are estimates. The [fourth arch at Stephansplatz 4](https://commons.wikimedia.org/wiki/File:Stephansplatz_4.jpg)
is narrower and lower. Its paving follows the two bends of the surveyed
path. The photograph shows the front only. The finish round the bend
is inferred from the other passages.

### Großer Zwettlhof, rows 18 and 21

[Stephansplatz 6](https://commons.wikimedia.org/wiki/File:Wien_01_Dommuseum_a.jpg)
shows a lighter flush timber transom on the left, a dark panelled one on
the right and two clear arches in the pale green museum glazing. The
[reverse view](https://commons.wikimedia.org/wiki/File:Stephansplatz6innenhofunddurchgaenge.jpg)
and [2018 courtyard photograph](https://commons.wikimedia.org/wiki/File:Wien,_Dommuseum,_Innenhof_--_2018_--_3068.jpg)
give the frame, cornice and ground-floor proportions. The side and rear
window spacing is inferred from the surveyed walls. The heights use the
Stephansplatz 6 survey. The rear door of row 20 remains unverified.

The display cases use the baked shelving of the neighbouring
Dombuchhandlung. The foreground books have original typographic jackets
and matching spines. The museum lists Johanna Schwanberg as editor of
[Zeig mir deine Wunde](https://dommuseum.at/zeigmirdeinewunde_publikationen)
(2018) and [In aller Freundschaft](https://dommuseum.at/freundschaft_publikation)
(2024). Stock and placement are inferred. The cases and notices do not
reproduce the cover illustrations.

### Blutgasse 3, row 3

The rear wall between (337.32, −160.78) and (338.57, −162.81)
measures 2.384 m. The former 2.50 m opening ran out of wall on both
sides. The 2.02 m passage is centred between those corners with room
for its stone returns. The portal survey checks the width at the wall,
including the angle of the walk.

The [lane photograph](https://commons.wikimedia.org/wiki/File:Wien_Blutgasse_-_Durchgang.jpg)
and [permission plaque](https://commons.wikimedia.org/wiki/File:Wien_Blutgasse_-_Durchgang_Schild.jpg)
inform the wheel guards, pots, vine and lettering. The photograph shows
a straight passage. It does not establish the exact placement of the
plaque, door, lamps or pots on this turning route.
