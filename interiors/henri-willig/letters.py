"""Hand traced from the Vienna entrance photograph listed in sources.md.
Run with Python and librsvg. The cheese wheels are raised in room.ts.
"""
from pathlib import Path
import subprocess

here = Path(__file__).parent
letters = """
M59 34 Q57 24 48 24 H31 Q18 24 18 44 T31 64 H47 Q57 64 59 53
M73 23 L71 66 M115 23 L113 66 M72 43 H114
M264 34 Q264 25 255 25 H234 Q224 25 224 35 T234 45 H254 Q264 45 264 55 T254 65 H234 Q224 65 223 55
M319 25 H278 V65 H319 M278 45 H315
M378 37 Q378 25 367 25 H354 Q342 25 342 36 Q342 45 352 45 H381 M353 45 Q341 45 341 55 T352 65 H367 Q377 65 377 55 V45
M403 67 V25 L427 63 L451 25 V67
M482 25 H493 Q511 25 511 45 T493 65 H482 Q464 65 464 45 T482 25
M524 67 V25 H552 Q565 25 565 35 T552 45 H524 M552 45 Q565 45 565 59 V67
M623 25 H580 V65 H623 M580 45 H620
"""
signature = """
M226 91 Q218 110 217 119 Q228 98 227 105 Q225 116 217 120
M235 103 Q227 132 243 103 L234 131
M270 92 L263 116 Q262 121 268 116 L278 94 M264 106 L275 102 M277 89 Q264 128 275 122
M277 114 Q289 108 286 104 Q283 102 278 112 Q274 127 288 115
M294 104 L290 119 Q306 93 299 112 T305 116
M310 104 L307 118 Q313 101 317 105 M322 104 Q316 126 325 116 M324 98 L325 96
M345 96 Q337 134 353 107 Q349 132 364 91
M369 104 Q362 125 371 115 M371 97 L372 96
M382 91 Q368 130 382 116 M391 91 Q378 128 391 115
M398 104 Q391 126 401 115 M400 97 L401 96
M410 107 Q409 100 404 111 Q399 127 412 105 L405 130
"""


def emit(stem, path, view, width, weight):
    coords = ' '.join(map(str,view))
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="{coords}">
    <rect x="0" y="0" width="640" height="140" fill="#fffaf1"/>
    <path d="{path}" stroke="#211f20" fill="none" stroke-width="{weight}"/>
    </svg>'''
    subprocess.run(['rsvg-convert','-w',str(width),'-o',here/(stem+'.png')],
                   input=svg.encode(), check=True)


emit('wordmark-0', letters, (14,20,105,50), 1575, 4.5)
for i in range(4):
    emit(f'wordmark-{i+1}', letters, (218+i*102,20,102,50), 1530, 4.5)
emit('name', signature, (214,86,202,48), 1818, 1.7)
