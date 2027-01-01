"""put.py worktree : where Charles VI stands, written into figures.ts from the measures of his mesh"""
import trimesh,re,sys; m=trimesh.load('out/karl-f.ply',process=False); b=m.bounds; c=b.mean(0); p=sys.argv[1]+'/src/geometry/prunksaal/figures.ts'; s=open(p).read()
s,n=re.subn(r"k\.stand\('charles'.*?\n","k.stand('charles', %.3f, %.3f - Y, %.3f, %.3f, 0, IVORY);\n"%(c[0],b[0][1]-.004,c[2],b[1][1]-b[0][1]),s); assert n==1; open(p,'w').write(s); print(c,b)
