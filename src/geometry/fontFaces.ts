export type Face =
  | 'grotesk' | 'bold' | 'light' | 'geometric' | 'heavy' | 'condensed' | 'didone' | 'roman' | 'classic' | 'humanist'
  | 'script' | 'slab' | 'rounded' | 'italic' | 'jugendstil' | 'clarendon';

/** How a sign is set: typeface, capitals, gap between letters in parts of the type size. */
export interface Setting {
  face: Face;
  caps?: boolean;
  track?: number;
}

/** Fonts that come with the common systems, the closest first. */
export const FONTS: Record<Face, string> = {
  grotesk: '500 # "Helvetica Neue", Helvetica, Arial, "Liberation Sans", Roboto, sans-serif',
  bold: '700 # "Helvetica Neue", Helvetica, Arial, "Liberation Sans", Roboto, sans-serif',
  light: '300 # "Helvetica Neue", "Segoe UI", Roboto, Arial, sans-serif',
  geometric: '500 # Futura, "Century Gothic", "Avenir Next", "URW Gothic", Roboto, sans-serif',
  heavy: '800 # "Avenir Next", "Arial Black", "Helvetica Neue", Roboto, sans-serif',
  condensed: '700 # "Avenir Next Condensed", "Arial Narrow", "Roboto Condensed", "Helvetica Neue", sans-serif',
  didone: '400 # Didot, "Bodoni 72", "Bodoni MT", "Playfair Display", "Noto Serif Display", Georgia, serif',
  roman: '600 # "Times New Roman", Times, "Liberation Serif", "Noto Serif", serif',
  classic: '600 # Baskerville, "Baskerville Old Face", "Palatino Linotype", Palatino, Georgia, "Noto Serif", serif',
  humanist: '500 # Optima, Candara, "Gill Sans", "Gill Sans MT", "Noto Sans", sans-serif',
  script: '700 # "Snell Roundhand", "Segoe Script", "Apple Chancery", "Dancing Script", cursive',
  slab: '700 # Rockwell, "Rockwell Nova", "American Typewriter", "Roboto Slab", Georgia, serif',
  rounded: '700 # "Arial Rounded MT Bold", "Varela Round", "Avenir Next", Verdana, sans-serif',
  italic: 'italic 600 # Baskerville, Georgia, "Times New Roman", "Noto Serif", serif',
  jugendstil: '700 # "Herculanum", "Copperplate", "Copperplate Gothic Bold", "Palatino Linotype", Georgia, serif',
  clarendon: '700 # "Superclarendon", Clarendon, Rockwell, "Roboto Slab", Georgia, serif',
};
