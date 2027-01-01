# Ordinary windows in the first district

I counted openings, including a pair of leaves and its fanlight as one, in these small crops. I left out shop displays, signs and lit stone. A reflected sky is easy to confuse with a net curtain, so dressing counts are lower bounds. A dash means that I could not read the fabric through the reflections. Times are the photographers’ local labels where supplied. There is no hour attached to either dusk picture.

| View and sample | Time | Count | Pale cloth | Lowered blind | Light visible |
| --- | --- | ---: | ---: | ---: | ---: |
| [Schönlaterngasse](https://commons.wikimedia.org/wiki/File:Die_Sch%C3%B6nlaterngasse_in_der_Wiener_Innenstadt._-_panoramio.jpg), three bays low on yellow wall and three in the narrow return | 08:38 | 6 | 2 | 1 | 0 |
| [Schönlaterngasse 3](https://commons.wikimedia.org/wiki/File:Haus-Sch%C3%B6nlaterngasse_3-01.jpg), first complete row over the shutters, four outer leaves open | 12:01 | 6 | 1 | 0 | 0 |
| [Graben](https://commons.wikimedia.org/wiki/File:Graben_Viena5.jpg), seven bays on the central ochre front and nine on the row below | 13:42 | 16 | 5 | 3 | 0 |
| [Graben looking towards the column](https://commons.wikimedia.org/wiki/File:Graben,_Vienna,_2006_(01).jpg), three rows of five above the shops on the left | dusk | 15 | — | — | 0 |
| [Stephansplatz](https://commons.wikimedia.org/wiki/File:Sttephanplatz,_Graben,_Vienna,_Austria.jpg), five bays and corner on four office floors, including the bright first row | dusk | 24 | — | — | 6 |
| [Graben in January](https://commons.wikimedia.org/wiki/File:Weihnachtsbeleuchtung_am_Graben_in_Wien.jpg), visible bays above the Trzesniewski sign at left | 19:36 | 5 | — | — | 1 |
| [Graben, August](https://commons.wikimedia.org/wiki/File:Graben_Wien_at_night_2022-08-08_01.jpg), five bays by three rows on right, upper cropped row omitted | 21:39 | 15 | — | — | 1 |
| [Same evening](https://commons.wikimedia.org/wiki/File:Graben_Wien_at_night_2022-08-08_02.jpg), six bays on the bottom three ordinary floors of the opposite pale building | 21:39 | 18 | — | — | 0 |

The daylight sample gives about 29% visibly covered by cloth and 14% by blinds. I allow for narrow curtains hidden by reflections. The Graben sample is dominated by business premises. Its late retail upper floors are much darker than the office row at dusk. The two late frames cover different blocks but are from the same walk, so they cannot establish occupancy across Vienna. The hourly curve in `windowRooms.ts` interpolates, with separate assumptions for homes and communal stairs. The upper-floor lights respond to sky brightness as well as time, so for example 19:36 in January differs from 19:36 in July.

The [two sashes of a Viennese box window](https://www.ja-fenster.at/ja-fenster-t%C3%BCren/hf-alt/) are 8–25 cm apart. The inner frame in the shader is 15.7 cm behind the outer glass. No photograph is in the build.
