Open typefaces for signs and inscriptions, each under the name of the one it stands for (`index.json`): the workers that build the city load them, so that
signs look alike on every machine, and so do those in the parts that `scripts/bake_parts.mjs` has built.
From https://github.com/google/fonts, all under the SIL Open Font License 1.1 (https://openfontlicense.org), cut down to European letters:
Inter Tight, Arimo, Jost, Mulish, Archivo Narrow, GFS Didot, Tinos, Libre Baskerville, Marcellus, Pinyon Script, Rokkitt, Varela Round, Cinzel, Gelasio, Cabin, EB Garamond, UnifrakturCook.

The distance and coverage atlas in `public/data/inscription.png` is rendered from
the Cinzel, EB Garamond, Libre Baskerville Italic, UnifrakturCook and Arimo files
here and [Textura Modern](https://www.1001fonts.com/textura-font.html)
by George Williams, also [SIL OFL 1.1](https://openfontlicense.org).
Regenerate with `python -I scripts/inscription_atlas.py /path/to/TexturaModern.ttf`.

The six texts set in the interior of St Stephen’s come from Franz Tschischka,
*Die Metropolitankirche zu St. Stephan in Wien* ([1823](https://archive.org/details/10011621bsb),
[1843](https://archive.org/details/10011622bsb)). The page or note for each
is in `src/geometry/dom/slabs.json`. Line breaks and punctuation have been
adapted to the panels. The locations and repeated uses of these six panels in
the model are approximate.

The `enamel` and `cast` alphabets in that same atlas are original vector
drawings in `scripts/street_alphabets.py`. They use Shapely 2 to unite the
strokes before measuring the outlines. No font file is needed for either.
The reference photographs are listed in `src/geometry/streetPlate.ts`.
The blue set draws the shared features of the notched first-district plates,
including joined st and ti. Letters absent from the photographs are inferred
from the same proportions. The six cast inscriptions use a separate set with
an upright Roman district numeral and long s. Shapes, wear and placement
at the surveyed corners are approximations.
