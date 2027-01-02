// Illustrative recipes and prices, not a venue's current offer. Letter
// codes refer to the sample recipe. Print the disclaimer on every card.
type Dish = [name: string, translation: string, codes: string, price: string];

const savoury: Dish[] = [
  ['Frittatensuppe', 'Beef broth with pancake strips', 'ACGL', '5,90'],
  ['Grießnockerlsuppe', 'Semolina dumpling soup', 'ACGL', '6,20'],
  ['Leberknödelsuppe', 'Liver dumpling soup', 'ACL', '6,40'],
  ['Erdäpfelsuppe', 'Cream of potato soup', 'GL', '6,90'],
  ['Kürbiscremesuppe', 'Pumpkin soup', 'GL', '6,50'],
  ['Gurkensalat', 'Cucumber salad with dill', 'G', '4,90'],
  ['Erdäpfelsalat', 'Viennese potato salad', 'LMO', '4,80'],
  ['Vogerlsalat', 'Corn salad with pumpkin oil', 'MO', '5,20'],
  ['Krautsalat', 'Cabbage and caraway salad', 'O', '4,60'],
  ['Liptauerbrot', 'Paprika cheese on rye', 'AGM', '6,10'],
  ['Schinkenbrot', 'Ham on buttered rye', 'AG', '7,20'],
  ['Käsebrot', 'Mountain cheese on rye', 'AG', '6,80'],
  ['Debreziner', 'Spicy sausages with mustard', 'M', '7,90'],
  ['Frankfurter', 'Vienna sausages and roll', 'AM', '7,50'],
  ['Rindsuppe', 'Beef broth with noodles', 'ACL', '5,70'],
  ['Schmalzbrot', 'Rye bread with lard', 'A', '4,90'],
];
const mains: Dish[] = [
  ['Wiener Schnitzel', 'Breaded veal cutlet', 'ACG', '26,90'],
  ['Tafelspitz', 'Boiled beef with chives', 'CGL', '25,60'],
  ['Wiener Saftgulasch', 'Viennese beef goulash', 'A', '18,90'],
  ['Krautfleckerl', 'Pasta with cabbage', 'AC', '13,80'],
  ['Eiernockerl', 'Dumplings with egg', 'ACG', '14,50'],
  ['Backhendl', 'Fried chicken', 'AC', '18,40'],
  ['Zwiebelrostbraten', 'Steak with fried onions', 'AGL', '25,90'],
  ['Geröstete Knödel', 'Fried bread dumplings', 'ACG', '13,60'],
  ['Käsespätzle', 'Cheese spaetzle', 'ACG', '15,60'],
  ['Schinkenfleckerl', 'Baked pasta with ham', 'ACG', '15,20'],
  ['Paprikahendl', 'Chicken in paprika sauce', 'AGL', '18,60'],
  ['Erdäpfelgulasch', 'Potato goulash', 'AL', '13,90'],
  ['Kalbsrahmgulasch', 'Creamy veal goulash', 'AGL', '22,60'],
  ['Gemüsestrudel', 'Vegetable strudel', 'ACGL', '14,90'],
  ['Wiener Beuschel', 'Veal ragout with dumpling', 'ACGLM', '18,20'],
  ['Zanderfilet', 'Pike perch with potatoes', 'ADG', '23,50'],
];
const drinks: Dish[] = [
  ['Kleiner Brauner', 'Espresso with cream', 'G', '3,60'],
  ['Großer Brauner', 'Double espresso with cream', 'G', '5,20'],
  ['Wiener Melange', 'Coffee with milk foam', 'G', '4,90'],
  ['Einspänner', 'Coffee with whipped cream', 'G', '5,60'],
  ['Franziskaner', 'Milky coffee with cream', 'G', '5,40'],
  ['Heiße Schokolade', 'Hot chocolate', 'FG', '5,40'],
  ['Eiskaffee', 'Coffee with vanilla ice cream', 'CG', '7,50'],
  ['Verlängerter', 'Long coffee with milk', 'G', '4,60'],
  ['Kapuziner', 'Coffee with a drop of cream', 'G', '4,70'],
  ['Milchkaffee', 'White coffee', 'G', '5,20'],
  ['Kaffee verkehrt', 'Hot milk with espresso', 'G', '5,30'],
  ['Kakao', 'Hot cocoa with milk', 'G', '4,90'],
  ['Mokka mit Schlag', 'Espresso with cream', 'G', '4,80'],
  ['Oberskaffee', 'Coffee with double cream', 'G', '5,30'],
  ['Eisschokolade', 'Iced chocolate with ice cream', 'CFG', '7,60'],
  ['Nusskaffee', 'Hazelnut milk coffee', 'GH', '5,80'],
];
const sweets: Dish[] = [
  ['Apfelstrudel', 'Apple strudel', 'AGH', '6,20'],
  ['Topfenstrudel', 'Curd cheese strudel', 'ACG', '6,40'],
  ['Kaiserschmarrn', 'Shredded pancake', 'ACG', '12,40'],
  ['Marillenknödel', 'Apricot dumplings', 'ACG', '9,60'],
  ['Sachertorte', 'Chocolate and apricot cake', 'ACFG', '7,80'],
  ['Gugelhupf', 'Marble ring cake', 'ACG', '5,40'],
  ['Mohnstrudel', 'Poppy seed strudel', 'ACG', '5,90'],
  ['Nussstrudel', 'Walnut strudel', 'ACGH', '5,90'],
  ['Malakofftorte', 'Almond cream cake', 'ACGH', '6,70'],
  ['Esterházyschnitte', 'Layered hazelnut slice', 'CGH', '6,80'],
  ['Palatschinken', 'Crêpes with apricot jam', 'ACG', '8,90'],
  ['Buchteln', 'Sweet rolls with custard', 'ACG', '8,20'],
  ['Topfentorte', 'Cheesecake', 'ACG', '6,60'],
  ['Linzer Torte', 'Almond and currant tart', 'ACGH', '6,90'],
  ['Kardinalschnitte', 'Meringue and coffee slice', 'ACG', '6,70'],
  ['Punschkrapfen', 'Rum fondant cake', 'ACFG', '4,90'],
];

// Stable under rebuilding, worker partitions and changes to adjacent shops.
export function menuFor(x: number, z: number, cafe: boolean) {
  let state = Math.imul(Math.round(x * 100), 73856093) ^ Math.imul(Math.round(z * 100), 19349663);
  function column(pool: Dish[]) {
    const choices = pool.slice();
    for (let i = 0; i < 6; i++) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const j = i + Math.floor((state / 4294967296) * (choices.length - i));
      [choices[i], choices[j]] = [choices[j], choices[i]];
    }
    return choices.slice(0, 6);
  }
  return cafe ? [column(drinks), column(sweets)] : [column(savoury), column(mains)];
}
