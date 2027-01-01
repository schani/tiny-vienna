"""place.py worktree : where the slab of each ruler lies in his box, written into figures.ts, so that slabs and not cloaks stand in the middle of the plinths"""
import json,sys,re
p=sys.argv[1]+'/src/geometry/prunksaal/figures.ts'; s=open(p).read(); o=[]
for n in 'laurel lion blessing baton crossed wig'.split(): d=json.load(open(f'out/{n}-slab.json')); o.append('%s: [%.3f, %.3f]'%(n,-d['x'],-d['z']))
s=re.sub(r"const MIDDLE: .*\n",'',s); s=s.replace("/** before the pillars: signs","const MIDDLE: Record<Who, V2> = { "+', '.join(o)+" };\n/** before the pillars: signs",1)
open(p,'w').write(s); print(o)
