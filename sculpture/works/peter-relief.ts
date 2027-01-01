import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { letter } from '../letters.ts';
import { onPeter } from './peter.ts';

function charlemagne(s: Sculpt) {
  // The carved field is in scans/karl-grosse.gz. Preserve the separate
  // inscription below the scene and the projecting stone sill.
  s.reliefScan = true;
  s.tone = '#bfbcb2';
  const g = -0.26;
  s.block([0, 2.95, g - 0.06], [4.7, 5.6, 0.1]);
  s.block([0, 0.34, g + 0.06], [4.7, 0.42, 0.2]);
  s.at({ pos: [0, 0.6, g + 0.13] }, () => s.block([0, 0, 0], [4.72, 0.16, 0.34]));
  letter(s, 'KAISER KARL DEM GROSSEN - DEM GRÜNDER DES OSTREICHS - STIFTER DIESER KIRCHE', [0, 0.415, g + 0.162], 0.15, 4.3, '#6a5844');
}

export default works({
  id: 'karl-grosse', name: 'Relief Kaiser Karl der Große', place: 'Peterskirche, east wall', photo: 'karl-grosse', artist: 'Rudolf Weyr', year: '1906', clear: 2,
  about: 'Relief on the east wall of the Peterskirche showing the legendary founding of the church by Charlemagne, who stands crowned with his sword as monks and builders raise the cross.', ...onPeter(13.5, 2.9, -0.2, 90), build: charlemagne,
});
