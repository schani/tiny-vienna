import { LANDMARK_FILES } from './geometry/heroes';
import type { BuildingRecord } from './types';

export interface Landmark {
  name: string;
  kicker: string;
  about: string;
  /** OSM ids of all its footprints, or the start of their OSM name */
  ids: string[] | string;
  /** footprints that bear another name */
  also?: string[];
}

/** The hand-modelled buildings. */
export const LANDMARKS: Landmark[] = [
  { name: 'Stephansdom', kicker: 'Cathedral · Stephansplatz', ids: 'Stephansdom',
    about: 'Vienna’s cathedral. The south tower, finished in 1433, rises 136 m; the roof pattern is made of about 230,000 glazed tiles. The Riesentor is open: on foot you can walk in.' },
  { name: 'Wiener Staatsoper', kicker: 'Opera house · Opernring 2', ids: 'Wiener Staatsoper',
    about: 'Designed by August Sicard von Sicardsburg and Eduard van der Nüll, opened in 1869. Bombed in March 1945 and reopened in November 1955.' },
  { name: 'Albertina', kicker: 'Museum · Albertinaplatz 1', ids: ['w293340844', 'r8075617', 'w1039289519', 'w1039289518', 'w227023529'],
    about: 'Palais Erzherzog Albrecht, standing on the Augustinerbastei, a bastion of the old city wall. It is named after Duke Albert of Saxe-Teschen, who founded its graphic collection. Hans Hollein’s wing-shaped roof over the entrance dates from 2003.' },
  { name: 'Hotel Sacher', kicker: 'Hotel · Philharmonikerstraße 4', ids: ['r1541459', 'w185709754'],
    about: 'Opened by Eduard Sacher in 1876 on the site of the old Kärntnertortheater. His father Franz created the Sachertorte in 1832.' },
  { name: 'Hotel Bristol', kicker: 'Hotel · Kärntner Ring 1', ids: ['w35336495'], about: 'Grand hotel opposite the Staatsoper, opened in 1892.' },
  { name: 'Palais Todesco', kicker: 'Palais · Kärntner Straße 51', ids: ['r156554'],
    about: 'Built from 1861 to 1864 for the banker Eduard von Todesco by Ludwig Förster and Theophil Hansen.' },
  { name: 'Palmenhaus', kicker: 'Glasshouse · Burggarten', ids: ['w28798683'],
    about: 'Jugendstil palm house by Friedrich Ohmann, built from 1902 to 1906. One wing houses tropical butterflies.' },
  { name: 'Michaelertrakt', kicker: 'Hofburg · Michaelerplatz',
    ids: ['w1022701010', 'w1022701011', 'w1022701012', ...range(1108356887, 1108356894), ...range(1108356907, 1108356917)],
    about: 'Ferdinand Kirschner completed the wing from 1889 to 1893, following plans by Joseph Emanuel Fischer von Erlach. The gate leads under the dome into the inner courtyard.' },
  { name: 'Neue Burg', kicker: 'Hofburg · Heldenplatz', ids: ['w1041903648', 'w1105055549', 'w682997388', 'w1105055545', 'w1105055548', 'r4523037'],
    about: 'Built from 1881 to 1913 to plans by Gottfried Semper and Carl von Hasenauer, the only wing of the planned Kaiserforum that was carried out. It houses reading rooms of the National Library, the Weltmuseum and the imperial armoury.' },
  { name: 'Prunksaal', kicker: 'Hofburg · Josefsplatz', ids: ['w1022701013', 'w293340836'],
    about: 'The Baroque hall of the court library, now the Austrian National Library, built in the 1720s to designs by Johann Bernhard Fischer von Erlach.' },
  { name: 'Augustinerkirche', kicker: 'Church · Augustinerstraße 3', ids: ['w1532970450', 'w1272026720', 'w1023577649', 'w1023577650'],
    about: 'Gothic parish church of the imperial court, consecrated in 1349. Its Herzgruft holds the hearts of the Habsburgs.' },
  { name: 'Peterskirche', kicker: 'Church · Petersplatz', ids: ['w1022428202', 'w1022428204', 'w1022428205', 'w1075766875'],
    about: 'Baroque church with an oval dome, begun in 1702 by Gabriele Montani, continued by Johann Lukas von Hildebrandt and consecrated in 1733.' },
  { name: 'Michaelerkirche', kicker: 'Church · Michaelerplatz', ids: range(1023577651, 1023577657),
    about: 'One of Vienna’s oldest churches, with a 13th-century core. The neoclassical front dates from 1792.' },
  { name: 'Kapuzinerkirche', kicker: 'Church · Neuer Markt', ids: ['w108670400'],
    about: 'Church of the Capuchins, consecrated in 1632. The Kaisergruft below is the burial place of the Habsburgs.' },
  { name: 'Annakirche', kicker: 'Church · Annagasse', ids: ['w149297019', 'w1039554004', 'w1039554005'],
    about: 'A Gothic church remodelled in the Baroque period, with ceiling frescoes by Daniel Gran.' },
  { name: 'Franziskanerkirche', kicker: 'Church · Franziskanerplatz', ids: range(1272026721, 1272026725),
    about: 'The Franciscans’ church of St. Jerome, built from 1603 to 1611. It is Vienna’s only church in the Renaissance style.' },
  { name: 'Malteserkirche', kicker: 'Church · Kärntner Straße 37', ids: ['w149297025', 'w1038108265'],
    about: 'Gothic church of the Order of Malta. The neoclassical street front was added from 1806 to 1808.' },
  { name: 'Ursulinenkirche', kicker: 'Church · Johannesgasse', ids: ['w149297035'], about: 'Baroque church of the former Ursuline convent, built from 1673 to 1675.' },
  { name: 'Minoritenkirche', kicker: 'Church · Minoritenplatz', ids: 'Minoritenkirche',
    about: 'Gothic hall church of the Friars Minor, given to the Italian congregation in 1784. The tower lost its spire in the Ottoman sieges of 1529 and 1683.' },
  { name: 'Kirche am Hof', kicker: 'Church · Am Hof 1', ids: 'Kirche Am Hof',
    about: 'Gothic church behind an early Baroque front of 1662, donated by the dowager empress Eleonora Gonzaga. The end of the Holy Roman Empire was proclaimed here in August 1806.' },
  { name: 'Lutherische Stadtkirche', kicker: 'Church · Dorotheergasse 18', ids: ['w116758233', 'w129791886'],
    about: 'Built in 1582 and 1583 as the church of the Königinkloster, Lutheran since 1783. The street front of 1907 was destroyed in 1945 and rebuilt in 1989.' },
  { name: 'Reformierte Stadtkirche', kicker: 'Church · Dorotheergasse 16', ids: ['w508994840', 'r1541403'],
    about: 'Designed by Gottlieb Nigelli and opened in 1784. Ignaz Sowinski added the neo-Baroque front and the tower in 1887.' },
  { name: 'Haas-Haus', kicker: 'Stock-im-Eisen-Platz', ids: ['w110548902', 'w1194026755'],
    about: 'Hans Hollein’s curved glass and stone building of 1990, much debated for facing the Stephansdom.' },
  { name: 'Looshaus', kicker: 'Michaelerplatz 3', ids: ['w107222887'],
    about: 'Built by Adolf Loos from 1909 to 1911 for the tailors Goldman & Salatsch. Its plain upper facade caused a scandal.' },
  { name: 'Hochhaus Herrengasse', kicker: 'Herrengasse 6–8', ids: ['r2474079', ...range(1030675366, 1030675371)],
    about: 'Vienna’s first high-rise, built by Siegfried Theiss and Hans Jaksch from 1931 to 1932.' },
  { name: 'Palais Equitable', kicker: 'Stock-im-Eisen-Platz 3', ids: ['w110548909', 'w1039294129'],
    about: 'Built by Andreas Streit from 1887 to 1891 for an American insurance company. The nail-studded Stock im Eisen stands in a niche on its corner.' },
  { name: 'Hotel Astoria', kicker: 'Hotel · Kärntner Straße 32–34', ids: ['r1541467', 'w185696195', 'w1039294127', 'w1039294128'], about: 'Built by Franz Mörtinger and opened in 1912, on part of the site of the Kärntner Hof, a building with a glass-roofed shopping arcade.' },
  { name: 'Grabenhof', kicker: 'Graben 14–15', ids: ['r2480159', 'r2480162'], about: 'Built in the 1870s by Otto Thienemann and the young Otto Wagner.' },
  { name: 'Steffl', kicker: 'Department store · Kärntner Straße 19', ids: ['w170277876'],
    about: 'Department store reaching back to Rauhensteingasse, where the house in which Mozart died in 1791 once stood.' },
  { name: 'Dorotheum', kicker: 'Auction house · Dorotheergasse 17', ids: ['w108526992'],
    about: 'Auction house founded by Emperor Joseph I in 1707. The present building by Emil von Förster was finished in 1901.' },
  { name: 'Bitzinger Würstelstand', kicker: 'Sausage stand · Albertinaplatz', ids: ['w202489567'], about: 'Sausage stand behind the Staatsoper, busy until late after performances.' },
  { name: 'Palais Lobkowitz', kicker: 'Palais · Lobkowitzplatz 2', ids: ['r1540898', 'w108526987'],
    about: 'Built from 1685 to 1687 by Giovanni Pietro Tencalla, with a portal of 1709 by Johann Bernhard Fischer von Erlach. Beethoven’s Eroica was first performed here in June 1804. Theatermuseum since 1991.' },
  { name: 'Palais Pallavicini', kicker: 'Palais · Josefsplatz 5', ids: ['r1541444'],
    about: 'Built in 1783 and 1784 by Johann Ferdinand Hetzendorf von Hohenberg for the banker Johann von Fries. Its plain front was criticised, and the portal was redesigned in response.' },
  { name: 'Palais Pálffy', kicker: 'Palais · Josefsplatz 6', ids: ['r2302029'],
    about: 'Mozart performed here with his sister in 1762, aged six. Badly damaged by bombs in 1944 and rebuilt with its old front.' },
  { name: 'Winterpalais', kicker: 'Palais · Himmelpfortgasse 8', ids: ['r2509778'],
    about: 'Prince Eugene of Savoy’s town palace, begun in 1697 by Johann Bernhard Fischer von Erlach and built in three phases until 1724. Lorenzo Mattielli carved the reliefs beside the portal.' },
  { name: 'Erzbischöfliches Palais', kicker: 'Archbishop’s palace · Rotenturmstraße 2', ids: ['r1541660'],
    about: 'Built from 1632 to 1641 under Giovanni Coccapani after a fire destroyed the old bishop’s court. The chapel of St. Andrew is part of the building.' },
  { name: 'Zacherlhaus', kicker: 'Brandstätte 6', ids: ['w93791686'],
    about: 'Designed by Jože Plečnik and built from 1903 to 1905 for a maker of insect powder, faced with polished granite. The archangel Michael is by Ferdinand Andri, the atlantes under the cornice by Franz Metzner.' },
  { name: 'Anker-Haus', kicker: 'Graben 10', ids: ['w135593627'],
    about: 'Designed by Otto Wagner, 1895. Two glazed storeys carry four floors of flats, and a glass studio stands on the roof.' },
  { name: 'Ronacher', kicker: 'Theatre · Seilerstätte 9', ids: ['w33720936', 'w1039514308', 'w1039514309', 'w1039514310', 'w1039514311'],
    about: 'Opened in 1872 as the Wiener Stadttheater by Ferdinand Fellner father and son and burnt out in 1884. Anton Ronacher had it rebuilt by Fellner & Helmer in 1887–1888 as a concert and ball house.' },
  { name: 'Äußeres Burgtor', kicker: 'Gate · Heldenplatz', ids: 'Burgtor',
    about: 'Built from 1821 to 1824 to plans by Peter Nobile, in place of a gate that Napoleon’s soldiers blew up in 1809. Rudolf Wondracek turned it into a war memorial in 1934 and left the outside as it was.' },
  { name: 'Palais Ferstel', kicker: 'Palais · Freyung 2 and Herrengasse 14', ids: 'Palais Ferstel',
    about: 'Bank and stock exchange building by Heinrich von Ferstel, 1856–1860, with a shopping passage between Freyung and Herrengasse. The Café Central is on the Herrengasse corner.' },
  { name: 'Palais Kinsky', kicker: 'Palais · Freyung 4', ids: 'Palais Kinsky',
    about: 'Built from 1713 to 1719 by Johann Lucas von Hildebrandt for Field Marshal Wirich Philipp Daun. It passed to the Kinsky family in 1790.' },
  { name: 'Palais Harrach', kicker: 'Palais · Freyung 3', ids: 'Palais Harrach',
    about: 'Built around 1690 for Ferdinand Bonaventura Harrach, with Domenico Martinelli among the architects. Bombed in 1944 and rebuilt from 1948 to 1952.' },
  { name: 'Schottenkirche', kicker: 'Church · Freyung 6', ids: 'Schottenkirche', also: ['context-828', 'context-837'],
    about: 'Church of the Benedictine Schottenstift, founded by Duke Heinrich II Jasomirgott in 1155. The present Baroque church was consecrated in 1648; the duke is buried here.' },
  { name: 'Schubladkastenhaus', kicker: 'Freyung 7', ids: 'Schubladkastenhaus',
    about: 'House by Andreas Zach. The name means “chest-of-drawers house”.' },
  { name: 'Stadtpalais Liechtenstein', kicker: 'Palais · Bankgasse 9', ids: 'Stadtpalais Liechtenstein',
    about: 'Begun in 1691 for Dominik Kaunitz under Domenico Martinelli, bought unfinished by Prince Johann Adam I of Liechtenstein in 1694 and completed in 1705. It still belongs to the family.' },
  { name: 'Palais Schönborn-Batthyány', kicker: 'Palais · Renngasse 4', ids: 'Palais Schönborn',
    about: 'Built from 1699 to 1706 to plans by Johann Bernhard Fischer von Erlach. Friedrich Karl von Schönborn acquired it around 1740.' },
  { name: 'Neue Aula', kicker: 'Academy of Sciences · Dr.-Ignaz-Seipel-Platz', ids: 'Neue Aula',
    about: 'Main building of the old university, built from 1753 to 1755 by Jean Nicolas Jadot. The Academy of Sciences moved in in 1857.' },
  { name: 'Jesuitenkirche', kicker: 'Church · Dr.-Ignaz-Seipel-Platz', ids: 'Jesuitenkirche',
    about: 'University church of the Jesuits, finished in 1631. Andrea Pozzo added the two towers from 1703 and painted a false dome on the ceiling inside.' },
  { name: 'Jesuitenkolleg', kicker: 'Old University · Dr.-Ignaz-Seipel-Platz', ids: 'Jesuitenkolleg',
    about: 'College of the Jesuits, who took over the university in 1623. The arcades of its court were walled up for a long time and reopened in 2022.' },
  { name: 'Domus Universitatis', kicker: 'Old University · Sonnenfelsgasse 19', ids: 'Domus Universitatis',
    about: 'Built in 1628 for the offices of the university. An arch over the Jesuitengasse joins it to the church.' },
  { name: 'Griechenkirche', kicker: 'Church · Fleischmarkt 13', ids: 'Griechenkirche',
    about: 'Greek Orthodox church of the Holy Trinity, cathedral of the metropolis of Austria since 1963. Theophil Hansen rebuilt it from 1856 and added the Byzantine front and tower by 1861.' },
  { name: 'Künstlerhaus', kicker: 'Exhibition hall · Karlsplatz 5', ids: 'Künstlerhaus',
    about: 'Built from 1865 to 1868 by August Weber for the Vienna artists’ association. It houses the Albertina modern.' },
  { name: 'Hotel Imperial', kicker: 'Hotel · Kärntner Ring 16', ids: 'Imperial',
    about: 'Built from 1862 to 1865 by Arnold Zenetti as the palace of Duke Philipp of Württemberg, and a hotel since the World’s Fair of 1873.' },
  { name: 'Palais Coburg', kicker: 'Palais · Coburgbastei 4', ids: 'Palais Coburg',
    about: 'Designed by Karl Schleps in 1839 and finished in 1845 on the Braunbastei, a remnant of the city walls. The nuclear agreement with Iran was negotiated here in 2015.' },
  ...LANDMARK_FILES.map(([, f]) => ({ name: f.title, kicker: f.kicker, about: f.about, ids: f.replaces })),
];

function range(from: number, to: number): string[] {
  return Array.from({ length: to - from + 1 }, (_, i) => `w${from + i}`);
}

/** Which building moves with which: landmarks as a whole, and OSM parts with the building they sit on. */
export function groupBuildings(buildings: BuildingRecord[], at: (x: number, z: number) => number[]): (i: number) => number {
  const parent = buildings.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const first = new Map<Landmark, number>();
  buildings.forEach((b, i) => {
    const l = landmarkOf(b);
    if (l) {
      if (first.has(l)) parent[find(i)] = find(first.get(l)!);
      else first.set(l, i);
    }
  });
  // blocks at the map edge come in pieces that share a name; two landmarks may share it as well
  const pieces = new Map<string, number>();
  const listed = buildings.map((b) => {
    const l = landmarkOf(b);
    return typeof l?.ids === 'object' || !!l?.also?.includes(b.id);
  });
  for (const own of [true, false]) buildings.forEach((b, i) => {
    if (!b.name || !b.id.startsWith('context') || listed[i] !== own) return;
    if (!pieces.has(b.name)) pieces.set(b.name, i);
    else if (!own) parent[find(i)] = find(pieces.get(b.name)!);
  });
  buildings.forEach((b, i) => {
    if (!b.isPart) return;
    const x = b.outer.reduce((s, p) => s + p[0], 0) / b.outer.length;
    const z = b.outer.reduce((s, p) => s + p[1], 0) / b.outer.length;
    for (const o of at(x, z)) if (o !== i && (!buildings[o].isPart || b.minH > 1)) parent[find(i)] = find(o);
  });
  const root = parent.map((_, i) => find(i));
  return (i) => root[i];
}

export const landmarkOf = (b: BuildingRecord): Landmark | undefined =>
  LANDMARKS.find((l) => (typeof l.ids === 'string' ? b.name.startsWith(l.ids) || l.also?.includes(b.id) : l.ids.includes(b.id)));
