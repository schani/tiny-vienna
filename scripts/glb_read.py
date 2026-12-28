"""Reads GLB files into plain arrays, in the pose they are saved in. No library needed but numpy."""
import json,struct,sys,numpy as np
CT={5120:'i1',5121:'u1',5122:'i2',5123:'u2',5125:'u4',5126:'f4'};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def load(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bin_=b[28+n:]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; c=NC[a['type']]; t=np.dtype('<'+CT[a['componentType']]); o=v.get('byteOffset',0)+a.get('byteOffset',0); s=v.get('byteStride',0) or c*t.itemsize
        r=np.ndarray((a['count'],c),t,bin_,o,(s,t.itemsize)).copy()
        if a.get('normalized'): r=r/np.iinfo(t).max
        return r
    def mat(nd):
        if 'matrix' in nd: return np.array(nd['matrix']).reshape(4,4).T
        M=np.eye(4); x,y,z,w=nd.get('rotation',[0,0,0,1]); 
        R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
        M[:3,:3]=R*np.array(nd.get('scale',[1,1,1])); M[:3,3]=nd.get('translation',[0,0,0]); return M
    W={}
    def walk(i,P):
        W[i]=P@mat(j['nodes'][i]); [walk(c,W[i]) for c in j['nodes'][i].get('children',[])]
    [walk(i,np.eye(4)) for i in j['scenes'][j.get('scene',0)]['nodes']]
    out=[]
    for i,nd in enumerate(j['nodes']):
        if 'mesh' not in nd or i not in W: continue
        for p in j['meshes'][nd['mesh']]['primitives']:
            A=p['attributes']; P=acc(A['POSITION']).astype('f8'); uv=acc(A['TEXCOORD_0']).astype('f8') if 'TEXCOORD_0' in A else None
            I=acc(p['indices']).ravel().astype('i8') if 'indices' in p else np.arange(len(P))
            if 'skin' in nd:
                s=j['skins'][nd['skin']]; ib=acc(s['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1); J=np.stack([W[q]@m for q,m in zip(s['joints'],ib)])
                jt=acc(A['JOINTS_0']).astype(int); w=acc(A['WEIGHTS_0']).astype('f8'); w/=w.sum(1,keepdims=True)+1e-9
                M=np.einsum('vk,vkij->vij',w,J[jt]); P=np.einsum('vij,vj->vi',M[:,:3,:3],P)+M[:,:3,3]
                names=[j['nodes'][q].get('name') for q in s['joints']]
            else: P=P@W[i][:3,:3].T+W[i][:3,3]; names=None
            m=j['materials'][p['material']] if 'material' in p else {}
            t=m.get('pbrMetallicRoughness',{}); img=None
            if 'baseColorTexture' in t:
                im=j['images'][j['textures'][t['baseColorTexture']['index']]['source']]; v=j['bufferViews'][im['bufferView']]; img=bin_[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
            out.append(dict(P=P,uv=uv,I=I.reshape(-1,3),img=img,col=t.get('baseColorFactor'),name=nd.get('name'),mat=m.get('name'),bones=names,alpha=m.get('alphaMode')))
    return out
if __name__=='__main__':
    for f in sys.argv[1:]:
        for m in load(f): print(f.split('/')[-1],m['name'],m['mat'],len(m['P']),len(m['I']),m['P'].min(0).round(3),m['P'].max(0).round(3),'uv' if m['uv'] is not None else '-',len(m['img'] or b''),m['alpha'],m['bones'] and m['bones'][:3])
