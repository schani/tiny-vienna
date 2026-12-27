import type { BuildingRecord } from '../types';

/** What photographs show differently from the building records: read by the houses, the card and the highlight. */
const CORRECTIONS: Record<string, Partial<Pick<BuildingRecord, 'roofColor' | 'wallColor' | 'h'>>> = {
  // Hofburg wings, against innere-stadt-ortho.jpg, hofburg_michaeler.jpg, hofburg_josefsplatz.jpg, hofburg_alt.jpg and palmenhaus.jpg
  // Reichskanzleitrakt
  w1108356918: { roofColor: '#a8523c', wallColor: '#f2e9d6' },
  w1108356919: { roofColor: '#574339', wallColor: '#ebe7db' },
  // Amalienburg
  r3898173: { roofColor: '#6f5b4e', wallColor: '#e6e3dc' },
  // Redoutensaaltrakt & Stallburg (hofburg_josefsplatz.jpg right & innere-stadt-ortho.jpg: warm reddish-brown terracotta!)
  w293340845: { roofColor: '#a24e38', wallColor: '#f4ede0' },
  r1360517: { roofColor: '#a8543d', wallColor: '#f2ead8' },
  // Schweizertrakt (innere-stadt-ortho.jpg: warm terracotta courtyard wing roofs!)
  w293340846: { roofColor: '#a4503a', wallColor: '#f1e8d6' },
  w293340853: { roofColor: '#a4503a', wallColor: '#f1e8d6' },
  // Augustinertrakt / rear wing behind Palmenhaus (palmenhaus.jpg background: pale cream facade + patinated grey-green roof!)
  w293340834: { roofColor: '#69877c', wallColor: '#f2eadc' },
  w293340860: { roofColor: '#69877c', wallColor: '#f2eadc' },
  // Leopoldinischer Trakt
  w1105055550: { roofColor: '#6f5b4e', wallColor: '#ece4c6' },
  // Neue Burg, corps de logis: parapet
  r4523037: { h: 31 },
};

export function correct(buildings: BuildingRecord[]): void {
  for (const b of buildings) {
    Object.assign(b, CORRECTIONS[b.id]);
    // the outline follows the Schweizertor, which has its own mesh: back to the line of the wall, one point per edge of the roof model
    if (b.id === 'w293340846') {
      const near = b.outer.filter(([x, z]) => Math.hypot(x + 334.3, z + 105.1) < 3.7);
      const [[ax, az], [bx, bz]] = [near[0], near[near.length - 1]];
      near.forEach((p, i) => {
        const t = [0, 0.01, 0.02, 0.98, 0.99, 1][i];
        p[0] = ax + (bx - ax) * t;
        p[1] = az + (bz - az) * t;
      });
    }
  }
}
