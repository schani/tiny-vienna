"""Back the clipped park surfaces at the exposed bank of the Stadtpark pond.

A vertical probe can find both a good lawn and a good sloping bank, while
a grazing view still sees the plinth between their different elevations.
Use the cut edge of each surveyed surface, including changes at road/path
junctions. The vertical return belongs to the bank, inside the kerb mask.
"""
import json

import shapely as s
from wall_clearance import marks, root, streets

def bank_faces(surfaces, polygons):
    cut = s.union_all([s.Polygon(q) for q in json.loads((marks/'stadtpark-teich.json').read_text())['cuts']])
    lines = []
    for row,shape in zip(surfaces,polygons):
        if not s.dwithin(shape,cut,.04): continue
        for ring in s.get_parts(shape.boundary):
            for a,b in zip(ring.coords,list(ring.coords)[1:]):
                line=s.LineString([a,b])
                if line.length<.01 or max(s.Point(q).distance(cut.boundary) for q in (a,b))>.04: continue
                if line.interpolate(.5,normalized=True).distance(cut.boundary)>.04:continue
                lines.append([*a,*b,row[2]])
    return lines


if __name__ == '__main__':
    file = marks/'stadtpark-teich/plan.json'
    plan = json.loads(file.read_text())
    surfaces = json.loads((root/'public/data/roads-detail.json').read_text())['surfaces']

    lines = bank_faces(surfaces, streets(surfaces))
    plan['rim']=lines
    print(len(lines),'bank faces')
    file.write_text(json.dumps(plan,separators=(',',':'),ensure_ascii=False))
