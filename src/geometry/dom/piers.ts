import type { Figure } from './insideKit';

// Felicitas Hausner, Univ. Wien, 2012, plan and figs. 1–44. Match each pier where
// the saint survives among the scans. Other figures stand in for a similar type,
// e.g. two crowned rulers and a mitred bishop at P1s. The model has one register under the canopies.
// Faces from south through east to north and back via west. North row first.
const PIERS: Array<[number, string[], string[]]> = [
  [-18.6, // west gallery
    ['brigitta', 'peter', 'ludwig', '', '', '', '', ''],
    ['', '', 'mark', 'leopold', 'kunigunde', '', '', ''],
  ],
  [-9.25, // P4
    ['sorrows', 'antonius', 'baptist', 'bishop', 'matthew', '', '', ''],
    ['synagoga', 'ecclesia', 'simeon', 'abbot', 'francis', '', '', ''],
  ],
  [0.65, // P3, pulpit
    ['zechariah', 'adalbert', 'kunigunde', 'veronica', 'madonna', 'paul', 'stanislaus', 'david'],
    ['ludwig', 'bishop', 'matthew', 'brigitta', 'luke', '', '', ''],
  ],
  [10.6, // P2
    ['catherine', 'sorrows', 'antonius', 'ecclesia', 'synagoga', '', '', ''],
    ['francis', 'paul', 'leopold', 'mark', 'peter', '', '', ''],
  ],
  [20.5, // P1, Epiphany
    ['baptist', '', '', '', '', 'brigitta', 'simeon', 'abbot'],
    ['', '', '', '', 'ludwig', 'stanislaus', 'madonna', 'david'],
  ],
  [32.3, // crossing
    ['bishop', '', '', '', 'catherine', '', '', ''],
    ['antonius', '', '', '', 'francis', '', '', ''],
  ],
  [40.25, // choir
    ['paul', '', '', '', 'veronica', '', '', ''],
    ['brigitta', '', '', '', 'peter', '', '', ''],
  ],
  [47.9, // choir
    ['simeon', '', '', '', 'ecclesia', '', '', ''],
    ['abbot', '', '', '', 'kunigunde', '', '', ''],
  ],
  [55.5, // choir
    ['baptist', '', '', '', 'synagoga', '', '', ''],
    ['ludwig', '', '', '', 'catherine', '', '', ''],
  ],
];

export function pierSaint(f: Figure): string | undefined {
  if (!f.of?.startsWith('pier#') || !f.of.includes('/saint#')) return;
  const row = PIERS.find(([x]) => Math.abs(x - f.at[0]) < 2);
  const face = (8 + Math.round(f.turn * 4 / Math.PI)) % 8;
  return row?.[f.at[2] < 0 ? 1 : 2][face] || undefined;
}
