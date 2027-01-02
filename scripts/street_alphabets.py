"""Original outlines, traced by eye in 100 cap-height units from the photos
listed in streetPlate.ts. No digitised third-party typeface. Build with
Shapely 2 and the dependencies of inscription_atlas.py. Coordinates up from
the baseline. Unite strokes before computing distances at their joins.
"""
from shapely import Point, Polygon, LineString, box, union_all
from shapely.affinity import scale, translate
from shapely.geometry.polygon import orient


def ellipse(x, y, a, b):
    return scale(Point(x, y).buffer(1, quad_segs=14), a, b)


def bowl(x, y, a, b, i, j):
    return ellipse(x, y, a, b) - ellipse(x, y, i, j)


def poly(*coords):
    return Polygon(list(zip(coords[::2], coords[1::2])))


def line(width, *coords):
    return LineString(list(zip(coords[::2], coords[1::2]))).buffer(width/2, quad_segs=5)


def curve(width, *pts):
    result = [pts[:2]]
    for i in range(2, len(pts), 4):
        a, b = result[-1]
        c, d, e, f = pts[i:i+4]
        for j in range(1, 15):
            t, u = j/14, 1-j/14
            result.append((u*u*a+2*u*t*c+t*t*e, u*u*b+2*u*t*d+t*t*f))
    return LineString(result).buffer(width/2, quad_segs=5)


def enamel():
    # Am Gestade, Donnergasse, Coburgbastei, Christinengasse. Flat thick
    # feet with eased corners, low bowls and a wide foot on the numeral.
    g = {}

    def put(name, *parts):
        g[name] = union_all(parts).buffer(1.4).buffer(-1.4)

    def foot(x, y=0, w=40):
        return box(x-w/2, y, x+w/2, y+11)

    def stem(x, h=70, low=0, bottom=True, top=True):
        s = box(x-10, low, x+10, h)
        if bottom:
            s |= foot(x, low)
        if top:
            s |= box(x-19, h-11, x+10, h)
        return s

    def arch(x):
        return union_all([curve(17, x,44,x+6,63,x+24,63,x+40,63,x+40,45),stem(x+40,48,top=False)])

    def dotted(s):
        return union_all([s, ellipse(22,91,8,9),ellipse(49,91,8,9)])

    dot = ellipse(10,10,10,11)
    put('.', dot)
    put(',', dot, curve(7,17,10,20,-5,7,-13))
    put('’', translate(g[','],yoff=78))
    put('-', box(0,31,35,45))
    put('1', stem(22,97,top=False), foot(22,0,44), line(14,3,79,24,94),ellipse(23,91,9,9))
    put('a', bowl(29,23,29,24,10,13), stem(48,47,bottom=False,top=False), box(40,0,67,11),
        curve(13,10,56,18,66,32,65,52,64,52,47), ellipse(12,53,10,9))
    put('b', stem(18,100,bottom=False), bowl(44,35,30,36,11,24))
    put('c', bowl(34,35,34,36,14,24)-box(34,16,70,53),ellipse(55,52,10,10),line(11,52,12,60,19))
    put('d', bowl(30,35,30,36,11,24),stem(56,100))
    put('e', bowl(34,35,34,36,14,24)-box(34,15,69,32),box(17,31,68,41),line(10,52,11,60,19))
    put('f', stem(19,78,top=False),box(0,58,46,70),curve(15,17,73,17,95,35,94,47,94,47,86),ellipse(47,85,9,9))
    put('g', bowl(30,35,30,36,11,24),stem(55,70,-4,bottom=False),foot(54,59,36),
        curve(14,58,4,59,-24,31,-24,17,-24,10,-16),ellipse(11,-14,9,8))
    put('h',stem(19,100),arch(19))
    put('i',stem(19),ellipse(18,90,11,11))
    put('j',stem(31,70,-7,bottom=False),ellipse(31,90,11,11),curve(14,34,-5,31,-35,9,-22),ellipse(10,-18,9,9))
    put('k',stem(19,100),foot(63,59,35),line(12,19,24,65,65),line(19,41,37,64,9),foot(62))
    put('l',stem(19,100))
    put('m',stem(19),arch(19),arch(59))
    put('n',stem(19),arch(19))
    put('o',bowl(35,35,35,36,14,24))
    put('p',stem(19,70,-29),bowl(45,35,30,36,11,24))
    put('q',stem(55,70,-29),bowl(30,35,30,36,11,24))
    put('r',stem(19),curve(14,23,41,33,68,52,62),ellipse(51,58,11,11))
    put('s',curve(13,53,51,47,66,26,65,8,64,9,51,9,43,29,39,55,33,54,20,51,4,31,5,11,5,6,18),
        line(13,6,5,6,19),line(12,53,51,53,64),line(15,17,45,44,31))
    put('t',poly(9,66,20,89,30,89,30,18,10,18),box(0,58,49,70),
        curve(14,17,21,17,5,33,6,45,6,46,17))
    put('u',scale(g['n'],-1,-1))
    put('v',foot(17,59,35),foot(58,59,33),poly(6,65,27,65,42,20,58,65,70,65,46,0,30,0))
    put('w',foot(16,59,32),foot(89,59,30),poly(5,65,25,65,37,21,49,68,63,68,75,21,86,65,99,65,80,0,63,0,52,40,41,0,24,0))
    put('x',foot(18,59,36),foot(58,59,31),foot(17,0,31),foot(57,0,36),line(18,16,61,59,9),line(12,59,62,15,7))
    put('y',g['v'],curve(13,36,3,24,-32,9,-23),ellipse(10,-20,9,9))
    put('z',box(0,0,60,11),box(0,59,60,70),box(0,47,11,70),box(49,0,60,23),poly(0,9,38,61,60,61,22,9))
    put('ß',stem(19,69,top=False),curve(16,17,64,16,95,39,93,72,92,42,57,69,49,63,22,60,4,43,7))
    for ch in 'aou':
        put(dict(a='ä',o='ö',u='ü')[ch],dotted(g[ch]))
    put('A',poly(9,6,40,100,60,100,93,6,69,6,45,80,22,6),foot(17),foot(81),box(24,28,73,40))
    put('B',stem(20,100),bowl(43,74,35,26,13,15),bowl(44,27,39,27,16,16),box(20,0,44,11),box(20,89,43,100))
    put('C',bowl(46,50,46,51,23,38)-box(46,17,94,82),box(68,65,83,99),line(12,72,13,81,28))
    put('D',stem(20,100),bowl(43,50,46,50,23,39)-box(-4,0,35,100),box(20,0,44,11),box(20,89,44,100))
    put('E',stem(20,100),box(19,89,77,100),box(62,70,77,100),box(19,0,78,11),box(63,0,78,30),box(19,45,56,56),box(48,33,60,68))
    put('F',g['E']-box(40,-1,81,31))
    put('G',g['C'],box(47,39,94,51),box(63,4,84,47))
    put('H',stem(20,100),stem(74,100),foot(20,89),foot(74,89),box(20,45,74,57))
    put('I',stem(20,100),foot(20,89))
    put('J',stem(52,100,27,bottom=False),foot(52,89),curve(17,54,31,54,5,29,7,10,7,10,25),ellipse(11,25,11,11))
    put('K',stem(20,100),foot(20,89),foot(72,89),foot(75),line(13,24,34,77,95),line(21,44,58,75,11))
    put('L',g['I'],box(19,0,76,12),box(61,0,76,32))
    put('M',stem(17,100),stem(91,100),foot(91,89),poly(18,100,37,100,57,38,76,100,94,100,60,0,46,0))
    put('N',stem(18,100),stem(77,100),foot(77,89),poly(16,100,37,100,82,29,82,0,68,0,16,78))
    put('O',bowl(47,50,47,51,24,39))
    put('P',g['I'],bowl(45,70,37,30,15,19),box(20,89,46,100),box(20,40,46,51))
    put('Q',g['O'],curve(12,37,10,59,7,64,-6,76,-26,94,-12))
    put('R',g['P'],curve(19,42,46,60,47,66,10),foot(72))
    put('S',scale(g['s'],1.34,1.4,origin=(0,0)))
    put('T',g['I'],box(-20,87,60,100),box(-20,68,-6,90),box(46,68,60,90))
    put('U',stem(18,100,34,bottom=False),stem(74,100,34,bottom=False),foot(18,89),foot(74,89),curve(18,17,36,16,7,46,8,76,7,75,36))
    for ch in 'VWXZY':
        put(ch,scale(g[ch.lower()],1.3,1.42,origin=(0,0)))
    # On Christinengasse and Coburgbastei the crossbars meet.
    old_t = g['t'] - box(30,57,51,73)
    put('st',g['s'], translate(old_t,xoff=58))
    put('ti',old_t, translate(g['i'],xoff=30))
    return g


def cast():
    # Petersplatz and Rauhensteingasse: narrow, angular lower case and
    # parallel hairline strokes inside the heavy capital uprights.
    g = {}

    def put(ch, *parts):
        g[ch] = union_all(parts)

    def bar(x, y=0, h=65):
        return poly(x,y+8,x+8,y,x+20,y+8,x+13,y+13,x+13,h-7,x+6,h,x-5,h-8,x,h-13)

    def point(x,y):
        return poly(x-8,y,x,y+8,x+8,y,x,y-8)

    def stem(x, y=0):
        return poly(x,y+8,x+9,y,x+19,y+9,x+13,y+13,x+13,90,x+16,99,x,90)

    def counter():
        return poly(0,9,0,52,24,66,41,55,41,13,18,0)-poly(13,17,13,55,28,49,28,10)

    def head():
        return curve(5,0,78,4,100,23,95,49,86,57,96) | poly(4,86,13,97,41,90,56,93,43,81,20,88)

    def shaft(x):
        return box(x-4,9,x+16,89) - box(x+1,16,x+6,82)

    def tail(x):
        return curve(5,x+8,25,x+6,-2,x-11,-1,x-25,1,x-18,12,x-13,16,x-7,9) | ellipse(x-12,9,6,5)

    put('I',box(5,0,19,100),box(0,0,24,5),box(0,95,24,100))
    put('.',point(8,7))
    put('-',poly(0,24,6,36,28,36,22,24))
    put('a',counter(),bar(29))
    put('b',stem(0),counter())
    put('c',counter()-box(20,10,44,47),point(31,53),line(4,17,3,35,15))
    put('d',counter(),poly(30,49,6,82,18,95,41,56))
    put('e',g['c'],line(5,9,24,36,51))
    put('f',bar(1,-20,88),line(6,0,51,31,51),poly(1,83,19,100,35,91,28,82,15,91,12,78))
    put('ſ',poly(1,-5,1,85,19,100,32,91,25,84,15,91,14,1),poly(-4,55,5,64,6,53))
    put('g',counter(),poly(28,39,41,46,41,-12,14,-29,4,-20,12,-14,24,-20,28,-16))
    put('h',stem(0),line(4,10,47,28,62),poly(23,57,30,66,41,57,41,10,28,-16,20,-20,28,4,28,51))
    put('i',bar(4),point(11,83))
    put('j',bar(4,-24),point(11,83))
    put('k',stem(1),poly(10,39,33,65,44,57,25,36,43,10,34,0,11,32,33,55))
    put('l',stem(0))
    put('m',bar(2),bar(25),bar(48),line(4,12,49,28,61),line(4,34,49,53,61))
    put('n',bar(2),bar(25),line(4,12,49,28,61))
    put('o',counter())
    put('ö',counter(),point(9,82),point(31,82))
    put('p',counter(),bar(0,-23))
    put('r',bar(2),line(4,10,45,28,61),point(30,57))
    put('s',poly(3,33,3,51,26,66,39,57,33,49,14,58,14,42,39,30,39,14,16,0,1,8,9,17,28,8,28,23),line(4,2,9,38,58))
    put('t',poly(5,9,5,72,18,84,18,17,29,11,19,0),poly(0,53,4,60,33,60,29,53))
    put('u',scale(g['n'],-1,-1))
    put('z',poly(0,55,12,65,33,58,40,62,18,30,37,33,40,9,20,-20,5,-26,3,-18,21,-12,27,2,25,21,4,17,26,49,8,53,0,48))
    put('F',head(),shaft(16),tail(16),line(4,5,54,46,54),point(44,54),line(2,8,50,8,58))
    put('J',head(),shaft(28),tail(28),curve(7,31,48,11,57,6,43,6,35,16,37),line(6,32,22,8,12))
    put('P',shaft(12),tail(12),curve(5,0,73,1,95,14,89,22,84,36,96),
        poly(22,83,46,99,63,84,63,54,21,30,21,38,48,55,48,78,38,87,20,76),line(2,42,91,42,52))
    put('R',g['P'],poly(26,39,45,46,60,12,68,14,56,0,49,4,33,32),line(2,30,31,44,2))
    put('M',head(),shaft(9),tail(9),shaft(38),shaft(67),line(6,18,79,39,96,51,86,65,96,77,85),
        line(3,22,18,45,4,73,16,83,6),point(44,8),point(77,8))
    # Ornamental split capitals. Cut the stripe out of a solid stem so
    # both ends are joined even when the hairline is less than a pixel.
    upper = poly(0,62,4,82,36,100,55,91,64,98,56,79,32,88,21,83,20,66,51,55,65,40,64,24,50,8,32,0,7,11,3,27,15,37,30,29,21,18,39,10,48,21,47,33,33,42,11,49)
    put('S',upper - poly(9,64,10,80,16,83,15,62,43,51,55,40,55,34,40,46),
        line(4,22,44,44,86),line(4,17,49,36,89),line(4,36,44,21,27))
    put('G',curve(13,54,80,38,102,13,78,-4,60,6,27,13,2,38,5,63,10,60,34,60,48,42,51),
        curve(6,61,89,43,109,12,84,-10,61,3,26,13,-4,43,1),
        shaft(30)&box(20,7,47,54),curve(5,22,52,35,43,52,58,59,75,46,83),point(52,80))
    return g


def outlines():
    # Optical side bearings, converted to the common sheet's 52-unit em.
    for hand, alphabet, spacing in [('cast',cast(),2.9), ('enamel',enamel(),6)]:
        for ch, shape in alphabet.items():
            if hand == 'cast':
                shape = shape.buffer(1.45,join_style='mitre',mitre_limit=1.5)
            shape = shape.simplify(.26).buffer(0)
            x, _, right, _ = shape.bounds
            rings = []
            for part in getattr(shape, 'geoms', [shape]):
                path = orient(part)
                for ring in [path.exterior, *path.interiors]:
                    rings.append([(a-x,b) for a,b in ring.coords])
            yield hand+ch, rings, right-x+spacing
