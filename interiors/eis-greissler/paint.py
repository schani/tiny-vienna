"""Original artwork for the offline trace. Noto Sans, SIL OFL 1.1."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).parent
paper, ink = '#f3f0eb', '#143d4c'
flavours = ['Vanille', 'Butterkeks', 'Apfel-Topfen', 'Zotter Schokolade',
            'Zotter Schokomousse', 'Haselnuss', 'Honig-Butterkeks',
            'Dinkel-Vanille', 'Graumohn', 'Kürbiskernöl', 'Weisse Schokolade',
            'Zwetschke', 'Mandel-Schokostückchen', 'Edelbitterschokolade',
            'Himbeere', 'Erdbeere', 'Zitronenmelisse', 'Brombeer-Zitrone']


def text(x, y, phrase, size, colour=paper, anchor='mm'):
    font = ImageFont.truetype('NotoSans-Regular.ttf', size)
    draw.text((x, y), phrase, fill=colour, font=font, anchor=anchor)


for key, bg, fg in [('tafel', ink, paper), ('karte', paper, ink)]:
    board = Image.new('RGB', (640, 1088), bg)
    draw = ImageDraw.Draw(board)
    text(320, 48, 'EIS-TAFEL', 44, fg)
    for i, name in enumerate(flavours[::2] if key == "karte" else flavours[1::2]):
        y = 144 + i*105
        draw.line((34, y-50, 606, y-50), fg)
        text(32, y, name, min(60, 1060//len(name)), fg, 'lm')
    board.save(root/f'{key}.png')

quote = Image.new('RGB', (960, 384), paper)
draw = ImageDraw.Draw(quote)
text(480, 124, 'Eis wie früher', 135, ink)
text(480, 265, '(nur besser)', 91, ink)
quote.save(root/'wort.png')

# Diagonal weave, then narrow grout along the tile boundaries.
check = Image.new('RGB', (256, 256))
pixels = check.load()
for x in range(256):
    for y in range(256):
        h, v = x < 128, y < 128
        colour = (213, 210, 204) if min(x % 128, y % 128) < 4 else (
            (125, 177, 200) if (v and h or (v or h) and (x+y) % 32 < 16)
            else (246, 241, 235))
        pixels[x, y] = colour
check.save(root/'karo.png')
# Rubbed paint follows the vertical brush direction. Two soft bands at
# bag and shoulder height, and strokes from shoes just above the skirting.
from random import Random
from PIL import ImageFilter, ImageChops
rng = Random(813)


def streaks(size, count, bands, length):
    field = Image.new('L', size, 255)
    marks = ImageDraw.Draw(field)
    for _ in range(count):
        x = rng.randrange(size[0])
        y = int(rng.gauss(rng.choice(bands)*size[1], size[1]*.028))
        marks.line((x, y, x+rng.randint(-length, length), y+rng.randint(-7,7)),
                   rng.randrange(200, 249), rng.randint(1, 5))
    return field.filter(ImageFilter.GaussianBlur(2))


for i in range(3):
    panel = Image.new('RGB', (384, 768), '#e8e7e2')
    brush = Image.new('L', (384, 12))
    brush.putdata([rng.randint(244, 255) for _ in range(384*12)])
    tone = ImageChops.multiply(brush.resize(panel.size), streaks(panel.size, 160, [.29, .68, .91], 43))
    ImageChops.multiply(panel, tone.convert('RGB')).save(root/f'panel{i}.png')

worn = Image.blend(check, Image.new('RGB', check.size, '#dfdad1'), .18)
wear = streaks(check.size, 72, [.09, .36, .71, .82], 18)
ImageChops.multiply(worn, wear.convert('RGB')).save(root/'queue.png')

handle = Image.new('RGB', (256, 128), '#e3e4e2')
ImageChops.multiply(handle, streaks(handle.size, 51, [.11,.22,.26], 48).convert('RGB')).save(root/'corner.png')
tag = Image.new('RGB', (708, 214), paper)
draw = ImageDraw.Draw(tag)
for i, (name, price) in enumerate([('1 Kugel','2,50'),('2 Kugeln','4,40'),('3 Kugeln','6,10')]):
    text(118+236*i, 54, name, 47, ink)
    text(118+236*i, 145, price, 69, ink)
tag.save(root/'preis.png')
