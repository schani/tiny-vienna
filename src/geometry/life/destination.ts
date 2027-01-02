/** A dot-matrix alphabet for destination displays. Each hexadecimal pair
 * describes one column from the top down, bits 0 through 7. The descender
 * is below the seven rows of the capitals. No dependence on system fonts.
 */
const columns: Record<string, string> = {
  ' ': '0000', '.': '60', ',': '8060', '-': '080808',
  '1': '427f40', '2': '6251494946', '3': '2241494936', '5': '2745454539',
  '7': '0171090503', '9': '064949492e',
  A: '7e0909097e', B: '7f49494936', D: '7f4141221c', E: '7f49494941', F: '7f09090901',
  H: '7f0808087f', J: '2040413f', K: '7f08142241', M: '7f020c027f',
  N: '7f0408107f', O: '3e4141413e', P: '7f09090906', S: '2649494932',
  W: '3f4038403f',
  a: '20545478', b: '7f444438', c: '384444', d: '3844447f', e: '38545458',
  f: '087e0901', g: '18a4a47c', h: '7f040478', i: '7d', j: '80403d',
  k: '7f102844', l: '3f40', m: '7c04780478', n: '7c040478', o: '38444438',
  p: 'fc242418', r: '7c0804', s: '48545424', t: '043f44', u: '3c40407c',
  ü: '3d40407d', v: '1c2040201c', w: '3c4030403c', z: '64544c',
};

export function destination(text: string): number[] {
  const dots: number[] = [];
  for (const letter of text) {
    const glyph = columns[letter];
    if (!glyph) throw new Error('Missing display character ' + letter);
    for (let i = 0; i < glyph.length; i += 2) dots.push(parseInt(glyph.slice(i, i + 2), 16));
    dots.push(0);
  }
  dots.pop();
  if (dots.length > 118) throw new Error('Destination too long: ' + text);
  return dots;
}
