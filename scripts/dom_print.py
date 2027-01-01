"""Typeset the Clementine Vulgate (eBible.org, latVUC), and the entrance brochures.
Pixel rectangles in furniture.ts include four pixels of bleed at each edge."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageChops

root = Path(__file__).resolve().parents[1]
paper, ink, red, gold, blue = '#f3e9d3', '#271a19', '#a21720', '#d7aa51', '#19455b'
sheet = Image.new('RGB', (2048, 4080), paper)

def font(size, style='Regular'):
    return ImageFont.truetype('/usr/share/fonts/liberation/LiberationSerif-' + style + '.ttf', size)

john = [
    'In principio erat Verbum, et Verbum erat apud Deum, et Deus erat Verbum.',
    'Hoc erat in principio apud Deum.',
    'Omnia per ipsum facta sunt: et sine ipso factum est nihil, quod factum est.',
    'In ipso vita erat, et vita erat lux hominum:',
    'et lux in tenebris lucet, et tenebræ eam non comprehenderunt.',
    'Fuit homo missus a Deo, cui nomen erat Joannes.',
    'Hic venit in testimonium ut testimonium perhiberet de lumine, ut omnes crederent per illum.',
    'Non erat ille lux, sed ut testimonium perhiberet de lumine.',
    'Erat lux vera, quæ illuminat omnem hominem venientem in hunc mundum.',
    'In mundo erat, et mundus per ipsum factus est, et mundus eum non cognovit.',
    'In propria venit, et sui eum non receperunt.',
    'Quotquot autem receperunt eum, dedit eis potestatem filios Dei fieri, his qui credunt in nomine ejus:',
    'qui non ex sanguinibus, neque ex voluntate carnis, neque ex voluntate viri, sed ex Deo nati sunt.',
    'Et Verbum caro factum est, et habitavit in nobis: et vidimus gloriam ejus, gloriam quasi unigeniti a Patre plenum gratiæ et veritatis.',
]

luke = [
    'Factum est autem in diebus illis, exiit edictum a Cæsare Augusto ut describeretur universus orbis.',
    'Hæc descriptio prima facta est a præside Syriæ Cyrino:',
    'et ibant omnes ut profiterentur singuli in suam civitatem.',
    'Ascendit autem et Joseph a Galilæa de civitate Nazareth in Judæam, in civitatem David, quæ vocatur Bethlehem: eo quod esset de domo et familia David,',
    'ut profiteretur cum Maria desponsata sibi uxore prægnante.',
    'Factum est autem, cum essent ibi, impleti sunt dies ut pareret.',
    'Et peperit filium suum primogenitum, et pannis eum involvit, et reclinavit eum in præsepio: quia non erat eis locus in diversorio.',
    'Et pastores erant in regione eadem vigilantes, et custodientes vigilias noctis super gregem suum.',
    'Et ecce angelus Domini stetit juxta illos, et claritas Dei circumfulsit illos, et timuerunt timore magno.',
    'Et dixit illis angelus: Nolite timere: ecce enim evangelizo vobis gaudium magnum, quod erit omni populo:',
    'quia natus est vobis hodie Salvator, qui est Christus Dominus, in civitate David.',
    'Et hoc vobis signum: invenietis infantem pannis involutum, et positum in præsepio.',
    'Et subito facta est cum angelo multitudo militiæ cælestis laudantium Deum, et dicentium:',
    'Gloria in altissimis Deo, et in terra pax hominibus bonæ voluntatis.',
]

def spread(verses, cut, name, no, pos, size):
    m = Image.new('RGB', (2040, 1432), paper)
    for j, text in enumerate((verses[:cut], verses[cut:])):
        page = Image.new('RGB', (1020, 1432), paper)
        d = ImageDraw.Draw(page)
        def title(y, line, n, color=red, style='Regular'):
            d.text((510, y), line, font=font(n, style), fill=color, anchor='mm')
        title(74, 'IN NATIVITATE DOMINI', 33, ink)
        d.text((935 if j else 85, 74), str(no+j), font=font(36), fill=ink, anchor='mm')
        for y, width in [(112, 4), (122, 2)]:
            d.line((80, y, 940, y), red, width)
        title(187, name if not j else 'EVANGELIUM', 42, red, 'Bold')
        title(248, ('Joann. I, 1–14.' if verses is john else 'Luc. II, 1–14.') if not j else
              ('Joann. I.' if verses is john else 'Luc. II.'), 36, ink, 'Italic')
        body = ' '.join(text)
        if not j:
            d.rectangle((82, 308, 216, 455), red, gold, 6)
            d.rectangle((93, 319, 205, 444), blue, gold, 2)
            for x in (103, 195):
                for y in (330, 433):
                    d.polygon([(x-6,y),(x,y-6),(x+6,y),(x,y+6)], gold)
            d.text((149, 383), body[0], font=font(134,'Bold'), fill='#ffde88', anchor='mm')
            body = body[1:]
        for n in range(56, 37, -1):
            f = font(n)
            words, lines = body.split(), []
            while words:
                x = 236 if not j and len(lines) < 3 else 82
                line = [words.pop(0)]
                while words and f.getlength(' '.join(line+[words[0]])) <= 938-x:
                    line.append(words.pop(0))
                lines.append((x, line))
            if len(lines)*n*1.14 <= 1040:
                break
        step = min(n*1.36, 1030/len(lines))
        for i, (x, words) in enumerate(lines):
            gap = (938-x-sum(f.getlength(w) for w in words))/(len(words)-1) if i+1<len(lines) else f.getlength(' ')
            for word in words:
                d.text((x, 306+i*step), word, font=f, fill=ink, anchor='la')
                x += f.getlength(word)+gap
        # Shadows between the sewn sections and warm outer margins.
        shade = Image.new('L', (1020,1))
        shade.putdata([round(255-96*(1-x/1020)**62-20*(1-x/1020)**9-11*(x/1020)**13) for x in range(1020)])
        if not j:
            shade = shade.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        m.paste(ImageChops.multiply(page, shade.resize(page.size).convert('RGB')), (1020*j,0))
    sheet.paste(m.resize(size, Image.Resampling.LANCZOS), pos)

spread(john, 8, 'Initium sancti Evangelii secundum Joannem.', 86, (4,4), (2040,1432))
spread(luke, 7, 'Sequentia sancti Evangelii secundum Lucam.', 78, (4,1444), (1528,1104))
sheet.paste(Image.open(root/'reference/photos/dom-inside/mohr.png').convert('RGB'), (1542,1446))
for i, topic in enumerate(['Hochaltar','Kanzel','Nordturm','Südturm','Orgel','Chor','Riesentor','Taufstein','Kapellen','Glasfenster','Glocken','Kirchenmusik']):
    m = Image.new('RGB', (160,312), ['#f5e9d1','#cddad9','#e9c8a8','#eadcb2'][i%4])
    d = ImageDraw.Draw(m)
    color = [red,blue,'#503c35'][i%3]
    d.rectangle((6,6,153,305), outline=color, width=2)
    d.rectangle((10,10,149,94), fill=color)
    for y, line, n, col in [(35,'DOMKIRCHE',17,paper),(57,'ST. STEPHAN',18,paper),(78,'W I E N',14,paper),
                             (169,topic,21,color),(199,'Ein Rundgang',16,ink),(220,'durch den Dom',16,ink),(278,'Wien I',16,color)]:
        d.text((80,y), line, font=font(n,'Bold'), fill=col, anchor='mm')
    d.line((80,105,80,146),color,5)
    d.line((65,119,95,119),color,5)
    sheet.paste(m,(8+i*170,2560))
# A pair of welcoming notices and the two object labels. Keep a printed
# margin outside the UV cuts, so the pale pages never bleed into the ink.
notices = [
    ('Welcome', 'To St. Stephen’s Cathedral', 'Please speak quietly.', 'No flash photography.'),
    ('Willkommen', 'Im Wiener Stephansdom', 'Bitte sprechen Sie leise.', 'Bitte nicht mit Blitz fotografieren.'),
    ('Die Kanzel', 'Um 1500', 'Die vier Kirchenlehrer Ambrosius, Hieronymus,', 'Gregor und Augustinus. Unten am Treppenfuß', 'blickt der „Fenstergucker“ aus dem Fenster.'),
    ('Kaiser Friedrich III.', 'Hochgrab aus rotem Marmor', 'Begonnen von Niklas Gerhaert van Leyden.', 'Vollendet im Jahr 1513.'),
]
for i, (title, sub, *lines) in enumerate(notices):
    page = Image.new('RGB', (1024, 600), '#6b1830')
    d = ImageDraw.Draw(page)
    d.rounded_rectangle((107, 21, 917, 579), radius=9, outline='#daa95b', width=2)
    d.text((148, 61), 'S T E P H A N S D O M    /    W I E N', font=font(22, 'Bold'), fill='#ffdd90')
    d.text((143, 109), title, font=font(74, 'Bold'), fill='#fff8eb')
    d.text((147, 201), sub, font=font(41, 'Italic'), fill='#fff4e8')
    d.line((149, 282, 875, 282), fill='#edc276', width=3)
    for j, line in enumerate(lines):
        face = font(45 if i < 2 else 34)
        assert d.textlength(line, font=face) <= 740, line
        d.text((148, 337 + 61*j), line, font=face, fill='#fffdf6')
    sheet.paste(page, (i%2*1024, 2880+i//2*600))

sheet.save(root/'public/data/dom-print.webp', quality=94, method=6)
