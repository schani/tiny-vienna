"""Typeset representative title pages, labels and explanatory panels for the showcases.
Public-domain works, modern catalogue text. Layout matches furniture.ts, not facsimiles.
Run from the repository root with Pillow and Liberation Serif installed.
"""
from pathlib import Path
from textwrap import wrap
from PIL import Image, ImageDraw, ImageFont

works = [
    ("C. IVLIVS CAESAR", "De bello Gallico", "Gallia est omnis divisa in partes tres, quarum unam incolunt Belgae, aliam Aquitani, tertiam qui ipsorum lingua Celtae, nostra Galli appellantur."),
    ("M. TVLLIVS CICERO", "De officiis", "Quamquam te, Marce fili, annum iam audientem Cratippum idque Athenis abundare oportet praeceptis institutisque philosophiae."),
    ("P. OVIDIVS NASO", "Metamorphoses", "In nova fert animus mutatas dicere formas corpora. Di, coeptis, nam vos mutastis et illas, adspirate meis primaque ab origine mundi ad mea perpetuum deducite tempora carmen."),
    ("T. LIVIVS", "Ab urbe condita", "Facturusne operae pretium sim si a primordio urbis res populi Romani perscripserim nec satis scio nec, si sciam, dicere ausim."),
    ("P. VERGILIVS MARO", "Aeneis", "Arma virumque cano, Troiae qui primus ab oris Italiam, fato profugus, Laviniaque venit litora, multum ille et terris iactatus et alto."),
    ("M. VITRVVIVS", "De architectura", "Architecti est scientia pluribus disciplinis et variis eruditionibus ornata, cuius iudicio probantur omnia quae ab ceteris artibus perficiuntur opera."),
    ("C. SALLVSTIVS", "Bellum Catilinae", "Omnis homines qui sese student praestare ceteris animalibus summa ope niti decet, ne vitam silentio transeant veluti pecora."),
    ("C. TACITVS", "Annales", "Urbem Romam a principio reges habuere. Libertatem et consulatum L. Brutus instituit. Dictaturae ad tempus sumebantur."),
]
boards = [
    ("Die Hofbibliothek", "Vom Josefsplatz führt die Treppe hinauf in den Prunksaal. Die hohen Regale folgen der Form des Raumes. Über den Büchern öffnet sich eine zweite Ebene mit einer umlaufenden Galerie."),
    ("Das Oval", "Im Zentrum des Saales steht Kaiser Karl VI. Die Marmorfiguren vor den Pfeilern wenden sich dem Raum zu. Hoch über ihnen wölbt sich die von Daniel Gran ausgemalte Kuppel."),
    ("Erde und Himmel", "Die Globen von Vincenzo Coronelli zeigen die Erde und den Sternenhimmel. Der schräge Messingring verläuft durch beide Pole. Der breite waagrechte Ring bezeichnet den Horizont."),
    ("Buch und Einband", "Die aufgeschlagenen Bände zeigen den Satzspiegel der Buchseite. Die breiten Ränder rahmen den Text. Am Rücken der geschlossenen Bücher sind die erhabenen Bünde zu erkennen."),
]
paper = Image.new("RGB", (2048, 1408), "#e9dbb9")
d = ImageDraw.Draw(paper)
red, ink = "#8d301e", "#352720"

def line(x, y, text, size, color=ink, face="Regular", width=210):
    while True:
        font = ImageFont.truetype(f"LiberationSerif-{face}.ttf", size)
        if font.getlength(text) < width:
            break
        size -= 1
    d.text((x, y), text, color, font=font, anchor="mt")

for i, (author, title, passage) in enumerate(works):
    for side in range(2):
        x, y = 128 + 256*i, side*384
        d.rectangle((x-114,y+14,x+114,y+370), outline="#996739")
        line(x, y+36, author, 18, face="Bold")
        line(x, y+78, title, 26, red, "Italic")
        line(x, y+121, "LIBER PRIMVS", 14)
        if not side:
            line(x, y+204, "* * *", 32, red)
        for j, text in enumerate(wrap(passage, 27) if side else []):
            line(x, y+162+j*19, text, 16 if not side else 15, face="Italic" if side else "Regular")
        line(x, y+338, "VINDOBONAE", 13, red)
    # The label measures 13 by 5.5 cm, but has a wide strip on the sheet.
    # Set it at physical aspect first so type is undistorted in the case.
    label = Image.new("RGB", (512, 216), "#e9dbb9")
    d = ImageDraw.Draw(label)
    line(256, 42, author, 44, red, width=460)
    line(256, 117, title, 46, face="Italic", width=460)
    paper.paste(label.resize((512, 48), Image.Resampling.LANCZOS), (1536, 768+48*i))
    d = ImageDraw.Draw(paper)
for i, title in enumerate(["Erdglobus", "Himmelsglobus"]):
    x = 1664 + 256*i
    line(x, 1200, title, 29, red)
    line(x, 1270, "Vincenzo Coronelli", 23, face="Italic")
    line(x, 1320, "Venedig", 20)
for i, (title, para) in enumerate(boards):
    x = i*384+192
    d.rectangle((x-192,768,x+191,1407), fill="#e5dfd1" if i % 2 else "#b4cbc0")
    line(x, 821, "ÖSTERREICHISCHE NATIONALBIBLIOTHEK", 16, width=336)
    line(x, 904, title, 36, red, "Bold", 338)
    for j, text in enumerate(wrap(para, 28)):
        line(x, 981+j*32, text, 24, width=332)
    line(x, 1340, "Prunksaal   ·   Wien", 20, face="Italic")
paper.save(Path("public/data/prunksaal/print.webp"), quality=90)
