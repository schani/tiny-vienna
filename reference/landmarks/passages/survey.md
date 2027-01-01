# Route exceptions and street sections

The walk survey starts on 2ee5be7c. The unit is a pair of successive
OSM nodes, identified by the way and destination node in
`scripts/route_stops.json`. An exception only covers that pair. The
test fails on a new stop even when another one disappeared, or if a
previously clear detour disappears. Retire a record when a route opens.
An unresolved record is a known defect or a question about access,
not evidence for closing a path.

A photo of the street entrance cannot establish who has permission to
walk through a courtyard or what lies beyond a door. These notes separate
observed openings, the mapped route and the work still needed.

## Stairs

| OSM ways | Evidence and handling |
| --- | --- |
| 28928257, 28928261, 96144851, 107740161 | [Neue Burg](https://commons.wikimedia.org/wiki/File:Neue_Burg_2014.jpg). Follow the surveyed flights in both directions. The four node pairs approach the curved terrace across stonework. |
| 260383376, 324559720, 324559722 | [Burgtor](https://commons.wikimedia.org/wiki/File:Wien_01_%C3%84u%C3%9Feres_Burgtor_a.jpg) and [crypt](https://commons.wikimedia.org/wiki/File:Krypta_im_%C3%84u%C3%9Feren_Burgtor_in_Wien_25.10.2008.jpg). The memorial levels are separate from the five street openings, each walked independently. |
| 692222413, 692222416, 692222417, 704873865 | [University floor plans](https://backend.univie.ac.at/fileadmin/user_upload/d_event/Dokumente/Raummanagement/PLAENE_NEU/Plaene_Hauptgebaeude/Gebaeudeplan/univie_Lageplaene_Hauptgebaeude_2019.pdf) and [arcade](../universitaet/arcade.jpg). The first pair lies east of the main court, the second pair in the rear wings. All four lie inside the building outline. Do not cut the outer wall along these lines. |
| 616371582 | [Tiefer Graben](../hohe-bruecke/hohe-bruecke-wien-tiefer-graben---08-10748335944-.jpg). Approach on the lower street, turn, climb and reach the pavement above. Starting from the deck at the same coordinates misses the stair. |
| 91858420 | [Albertina](https://commons.wikimedia.org/wiki/File:Wien_Albertina_Treppe.jpg). The escalator is separate from the pedestrian staircase tested as 29065324. |
| 1577511714 | [Goethe](https://commons.wikimedia.org/wiki/File:Goethe_z03.JPG). The centre line runs into the monument base. |
| 1172113411 | The last node is a pedestrian garage entrance at level −1. A picture of the Beethoven monument alone gives no basis for placing the landing. |
| 1280011214 | The way starts at the main door. [Beethovenplatz](https://commons.wikimedia.org/wiki/File:Wien_01_Beethovenplatz_g.jpg) is a street reference only. |
| 1106013639 | [Kleine Ungarbrücke](https://commons.wikimedia.org/wiki/File:1010_Wien,_Stadtpark_Kleine_Ungarbr%C3%BCcke_02_2023-07-20.jpg). The barrier node 10120587749 is tagged as a chain. |
| 1106013637 | [Stadtpark](https://commons.wikimedia.org/wiki/File:Wien_Fluss_Stadtpark.jpg). Five mapped steps beside a lamp. |
| 133677637, 952560457 | [Marienbrücke](../donaukanal/marien.jpg). The concrete quay stairs and the wooden bridge flight are different structures. |
| 1539892168 | [Schottenring](https://commons.wikimedia.org/wiki/File:Donaukanal_U-Bahn-Schottenring_Tel_Aviv_Beach_2012.jpg). The bank stairs and bridge deck overlap in plan. |
| 566225271 | [Palmenhaus](../../streets/burggarten/palmenhaus/046.jpg). The winding path approaches the side of the straight garden ramp. The two big flights beside the fountain are tested separately. |

## Covered stretches

Each row accounts for one or more of the original 31 stopped pairs. The
[passage references](README.md) include the other entrance photographs.

| OSM ways | Pairs | Evidence and handling |
| --- | ---: | --- |
| 348491117, 349498511, 353893663, 353893669 | 6 | Ankerhof, Tuchlaubenhof and both ends of Zwettlhof. Each centre line hits a post. A 50 cm offset clears all six. |
| 326630559 | 2 | Follow the kink beside the jamb on the Reitschulgasse route, 50 cm to the side. |
| 104939933 | 1 | Bäckerstraße centre bollard. The pedestrian lane beside it must pass. |
| 1230785498 | 1 | Stallburg stable grille. The connection with the public passage stays open. |
| 1266588975, 1266588977, 1266588981, 1332595791 | 6 | Hanuschhof and Gonzagagasse. Two mapped lifting barriers and two inferred gratings. Test the approach on each side and the barrier itself. |
| 360818417 | 1 | Vestibül summer tables. Check access in winter. |
| 1592988940 | 1 | A disused house railway, not a public footway. |
| 253360113 | 1 | Museum entrance at Palais Mollard-Clary. The route stops at the inner doors. |
| 558833257 | 1 | [Kursalon on Johannesgasse](../kursalon/d0e51aec.jpg). The old ramp feet floated above the sloping street. The test climbs and descends in both directions on three lines, and stops at the front rail. |
| 562528793 | 2 | [KHM delivery door](https://commons.wikimedia.org/wiki/File:Kunsthistorisches_Museum_Wien_-_delivery_01.jpg). The OSM lift gate permits foot traffic. The delivery axis meets the model courtyard at local z −20.15. Portal width and interior finish are estimates. |
| 1226011519, 1226011514 | 3 | [Schottengasse 3](https://commons.wikimedia.org/wiki/File:Schottengasse_3.jpg). The southern inner way is 2.3 m from the modelled gate. The northern inner drive has no corresponding opening established in the survey. Both street entrances and the southern inner gate pass. |
| 388375555 | 1 | [Ferstelpassage](https://commons.wikimedia.org/wiki/File:Passieren_bei_Frestl_-_panoramio.jpg). The perpendicular spur ends within Hardegg. The photograph shows the main arcade only. Side access unresolved. |
| 424683642 | 2 | [Congress entrance](https://www.hofburg.com/en/rooms/orientation/entrance_heldenplatz). This crosses the Festsaaltrakt, away from both Leopold passages. Public through access unresolved. |
| 326831105 | 1 | [Schauflergasse](https://commons.wikimedia.org/wiki/File:Hofburg_Schauflergasse_-_1.jpg). This short Amalienburg service spur is separate from the tested Schauflertor walk. |
| 725981449 | 1 | [Postgasse](https://commons.wikimedia.org/wiki/File:Postgasse_6.jpg). Motor traffic is private. This street view does not establish the gate into the Stöcklgebäude. |
| 264671201 | 1 | [University plans](https://backend.univie.ac.at/fileadmin/user_upload/d_event/Dokumente/Raummanagement/PLAENE_NEU/Plaene_Hauptgebaeude/Gebaeudeplan/univie_Lageplaene_Hauptgebaeude_2019.pdf). A service drive to an entrance inside the south wing. No confirmed through walk. |

## Parked traffic

Run `node scripts/check_parking_hours.mjs`. This compares the cells changed
since construction of the walk map with the active vehicle instance slots
at 15:00, 23:00 and 15:00 again. It includes scooters, taxis and vans.
The earlier layout marked 4,193 empty cells by day and 5,834 by night,
and missed three each time. All three passes now match. This test checks
the loaded vehicle dimensions against the actual pose and visibility.
It does not test the shape of each fender.

## Reproducing the section scan

Collect the close meshes with `check_open_shapes.mjs` in a fresh directory
according to that script's instructions. Use the same checkout for the
walk map and the meshes. Run these commands at the root of the checkout.

```sh
mkdir -p /tmp/streets
node scripts/check_gates.mjs --sections /tmp/streets --list
node scripts/check_walk_sections.mjs /tmp/meshes /tmp/streets
```

The second command builds crossing lines on the half-metre walking grid
reachable from the central street. At each centre the walker tests each
cardinal direction, including the two shoulder probes. A contact is
backed when a triangle clipped to the body height comes within 30 cm
of a tested position. The converse checks whether a reachable centre
comes within 4 cm of a drawn triangle between shin and head height.
The last command streams triangles in bounded batches and writes
`contacts.tsv` with world coordinates, approach direction or object.
These are candidates for inspection. Overhanging leaves, cloth and light
fixtures can reach into the body without being a solid wall. The test
does not model running traffic or moving people.
