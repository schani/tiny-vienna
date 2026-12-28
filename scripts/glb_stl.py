"""GLB files of scans to STL for scripts/bake_scans.mjs, nodes set in place: python scripts/glb_stl.py <out folder> <file.glb> ..."""
import sys,json,struct,numpy as np
def load(f):
    d=open(f,'rb').read(); n=struct.unpack('<I',d[12:16])[0]; j=json.loads(d[20:20+n]); b=memoryview(d)[20+n+8:]
    if j.get('extensionsRequired'): print(f,'needs',j['extensionsRequired'])
    T={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'}; C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t=np.dtype(T[a['componentType']]); c=C[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); s=v.get('byteStride',0)
        if s and s!=t.itemsize*c: return np.lib.stride_tricks.as_strided(np.frombuffer(b,t,count=1,offset=o),(a['count'],c),(s,t.itemsize)).copy()
        return np.frombuffer(b,t,count=a['count']*c,offset=o).reshape(-1,c)
    out=[]
    def mat(n):
        if 'matrix' in n: return np.array(n['matrix'],float).reshape(4,4).T
        M=np.eye(4); 
        if 'scale' in n: M=np.diag([*n['scale'],1.])
        if 'rotation' in n:
            x,y,z,w=n['rotation']; R=np.eye(4); R[:3,:3]=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]; M=R@M
        if 'translation' in n: P=np.eye(4); P[:3,3]=n['translation']; M=P@M
        return M
    def walk(i,M):
        n=j['nodes'][i]; M=M@mat(n)
        if 'mesh' in n:
            for p in j['meshes'][n['mesh']]['primitives']:
                if p.get('mode',4)!=4: continue
                v=acc(p['attributes']['POSITION']).astype(float); v=v@M[:3,:3].T+M[:3,3]
                ix=acc(p['indices']).ravel() if 'indices' in p else np.arange(len(v)); out.append(v[ix].reshape(-1,3,3))
        for c in n.get('children',[]): walk(c,M)
    for r in j['scenes'][j.get('scene',0)]['nodes']: walk(r,np.eye(4))
    return np.concatenate(out)
if __name__=='__main__':
    import os
    for f in sys.argv[2:]:
        t=load(f); s=(t.max((0,1))-t.min((0,1))).max(); a=np.zeros(len(t),np.dtype([('n','<f4',3),('v','<f4',(3,3)),('a','<u2')])); a['v']=(t-t.min((0,1)))/s*2000
        open(f"{sys.argv[1]}/z{os.path.basename(f)[:-4]}.stl",'wb').write(b'\0'*80+struct.pack('<I',len(t))+a.tobytes()); print(f,len(t))
