"""stl.py in.ply out.stl"""
import sys,trimesh; m=trimesh.load(sys.argv[1],process=False); m.export(sys.argv[2]); print(len(m.faces),m.bounds.round(3).tolist())
