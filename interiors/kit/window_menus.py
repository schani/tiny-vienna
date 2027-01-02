"""python interiors/kit/window_menus.py

Reprint the Vienna counter cards from documented menu items only.
The source links are in each shop's sources.md. No facsimile photography.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]


def card(shop, stem, lines, paper='#fff5df', ink='#372118', border=True):
    path = root/shop/(stem+'.png')
    with Image.open(path) as old:
        w, h = old.size
    sheet = Image.new('RGB',(w,h),paper)
    draw = ImageDraw.Draw(sheet)
    if border:
        unit = min(w,h)/1400
        for offset, thickness in [(36,17),(64,5)]:
            pad = round(offset*unit)
            draw.rectangle((pad,pad,w-pad,h-pad),outline='#cc9a4e',width=round(thickness*unit))
    step = .78*h/len(lines)
    for i, line in enumerate(lines):
        weight = 'Regular' if i else 'Bold'
        font = ImageFont.truetype('/usr/share/fonts/noto/NotoSerif-'+weight+'.ttf',100)
        size = min(step*(.54 if i else .61), w*81/font.getlength(line))
        draw.text((w/2,.11*h+step*(i+.5)),line,font=font.font_variant(size=round(size)),fill=ink,anchor='mm')
    sheet.save(path)


# The photographed cream signs have double gold rules. The application
# reconstructs them analytically on top of the single-colour type.
for name, rows in {
    'food':['KONDITOREI','Sachertorte','Nusstorte','Apfeltorte','Himbeer-Mohntorte','Millefoglie','Cheesecake'],
    'coffee':['KAFFEE','Espresso','Cappuccino','Wiener Melange','Verlängerter','Caffèlatte','Caffè Corretto'],
    'panel0':['GELATO','Vanille','Schokolade','Pistazie'],
    'panel1':['EXTRAS','Frische Früchte','Amarenakirschen','Waffeln'],
    'panel2':['PASTICCERIA','Torta della Nonna','Mousse au Chocolat','Topfen-Waldbeertorte'],
    'panel3':['TEE','Jasmin','Morokkan Mint','Chai Latte'],
}.items():
    card('cafe-europe', name, rows)

for name, rows in {
    'coffee':['HEISSGETRÄNKE','Espresso','Latte Macchiato','Heiße Schokolade','Schwarztee','Grüner Tee'],
    'price':['EISKAFFEE','Bombardino','Affogato','Eiscafé'],
    'ice':['COPPE','Amarena','Amaretto','Bananensplit','Birne Helene','Cassata'],
    'sundae':['FROZEN YOGHURT','Natur','Mit Obst'],
}.items():
    card('zanoni',name,rows,'#fffef8','#20364a',False)

card('heiner','price',['Linzertorte 600 g','im Holzkisterl'],border=False)


# The rightmost illuminated panel has a green V. Only that heading
# can be read with certainty, so no guessed vegan product claims.
path = root/'zanoni'/'vegan.png'
with Image.open(path) as old:
    w,h = old.size
sheet = Image.new('RGB',(w,h),'#fffef8')
draw = ImageDraw.Draw(sheet)
face = ImageFont.truetype('/usr/share/fonts/noto/NotoSerif-Bold.ttf',round(.09*w))
draw.text((w/2,.24*h),'VEGANES EIS',font=face,fill='#173c36',anchor='mm')
draw.ellipse((.22*w,.60*h-.28*w,.78*w,.60*h+.28*w),outline='#27684e',width=round(.014*w))
draw.line([(.35*w,.49*h),(.5*w,.74*h),(.66*w,.45*h)],fill='#27684e',width=round(.046*w))
sheet.save(path)

card('meinl','menu',['CAFÉ BAR','Espresso','Wiener Melange','Cappuccino','Verlängerter'],'#003d46','#fff2d9')
for i, cake in enumerate(['Sacher','Millefoglie','Mohn','Nuss','Apfel','Cheesecake']):
    card('cafe-europe','cake'+str(i),[cake])

# At shelf size only the category is legible in the reference. Keep the
# tag and its holder but never infer a retail price from an online shop.
card('heindl','hand',['Pralinen'],'#fff3db','#881923')
card('lindt','price',['LINDOR','Kugeln'],'#fff8ec','#422010')
for shop,stem,names,paper,ink in [
    ('aida','tag',['Sachertorte','Punschkrapferl','Linzer','Esterházy','Mozart','Aïdatorte'],'#ffd7dc','#5c2f31'),
    ('diglas','',['Sachertorte','Fruchttorte','Apfelstrudel','Topfenstrudel','Mehlspeisen','Fruchttarte','Bananenschnitte','Torten'],'#fff5df','#472517'),
    ('witzky','ticket',['Dirndl','Trachtenmode','Röcke'],'#fff6df','#183f33'),
    ('world-of-souvenirs','price',['Wien','Andenken','Souvenirs','Geschenke'],'#fff3de','#9d1822'),
    ('zwilling','price',['PRO','FOUR STAR','GOURMET','MIYABI'],'#fff6eb','#442113'),
]:
    for i,name in enumerate(names):
        card(shop,stem+str(i),[name],paper,ink,border=False)
