"""Reads meshes and pictures out of the editor files of Unreal Engine 4 in which the CARLA simulator keeps its vehicles (CC BY 4.0).

Axes on the way: x to the left of the car, y up, z ahead, metres."""
import io, os, re, struct, zlib
import numpy as np
from PIL import Image

HOME = os.environ.get('CARLA', os.path.expanduser('~/.cache/tw-scratch/cars/carla')) + '/'


class R:
    def __init__(s,b,o=0): s.b=b;s.o=o
    def i(s): v=struct.unpack_from('<i',s.b,s.o)[0]; s.o+=4; return v
    def I(s): v=struct.unpack_from('<I',s.b,s.o)[0]; s.o+=4; return v
    def q(s): v=struct.unpack_from('<q',s.b,s.o)[0]; s.o+=8; return v
    def H(s): v=struct.unpack_from('<H',s.b,s.o)[0]; s.o+=2; return v
    def s_(s):
        n=s.i()
        if n==0: return ''
        if n<0: v=s.b[s.o:s.o-2*n].decode('utf-16le'); s.o-=2*n; return v[:-1]
        assert n<4096,n
        v=s.b[s.o:s.o+n].decode('latin1'); s.o+=n; return v[:-1]
class Asset:
    def __init__(s,path):
        s.b=open(path,'rb').read(); r=R(s.b); assert r.I()==0x9E2A83C1
        s.leg=r.i(); r.i(); s.ver=r.i(); r.i(); s.custom={}
        for _ in range(r.i()): g=s.b[r.o:r.o+16].hex(); r.o+=16; s.custom[g]=r.i()
        s.head=r.i(); r.s_(); s.flags=r.I(); nc,no=r.i(),r.i()
        if s.ver>=516: r.s_()
        if s.ver>=459: r.i(); r.i()
        ec,eo,ic,io=r.i(),r.i(),r.i(),r.i()
        r.o=no; s.names=[]
        for _ in range(nc):
            s.names.append(r.s_()); r.o+=4 if s.ver>=504 else 0
        r.o=io; s.imports=[]
        for _ in range(ic):
            r.o+=8; c=s.names[r.i()]; r.i(); outer=r.i(); n=s.names[r.i()]; r.i(); s.imports.append((c,n,outer))
            if s.ver>=520: r.o+=8
        r.o=eo; s.exports=[]
        for _ in range(ec):
            st=r.o; c,su=r.i(),r.i()
            if s.ver>=508: r.i()
            r.i(); n=s.names[r.i()]; r.i(); r.I(); sz,of=(r.q(),r.q()) if s.ver>=511 else (r.i(),r.i())
            r.o+=12+16+4+4+4   # forced, notclient, notserver, guid, pkgflags, notalways, isasset
            if s.ver>=507: r.o+=20
            s.exports.append((s.name(c),n,of,sz))
    def name(s,i): return s.imports[-i-1][1] if i<0 else 'E%d'%i


def blob(a):
    b=a.b; o=b.find(b'\xc1\x83\x2a\x9e',8); out=[]
    while 0<o<len(b)-60:
        r=struct.unpack_from('<8Q'[:1]+'qqqq',b,o); tag,blk,cs,us=r; n=(us+blk-1)//blk; q=o+32; sz=[struct.unpack_from('<qq',b,q+16*i) for i in range(n)]; q+=16*n; d=b''
        for c,u in sz: d+=zlib.decompress(b[q:q+c]); q+=c
        out.append(d); o=b.find(b'\xc1\x83\x2a\x9e',q)
    return out
def attr(d,name,t,w):
    """all channels"""
    m=re.search(re.escape(name)+b' ?'+bytes(1),d); o=m.end(); ty,n,ch=struct.unpack_from('<iii',d,o); o+=12; out=[]
    for _ in range(ch):
        es,c=struct.unpack_from('<ii',d,o); o+=8; out.append(np.frombuffer(d,t,c*w,o).reshape(c,w)); o+=es*c
    return out
def static(path):
    a=Asset(path); d=blob(a)[0]; I=lambda o:struct.unpack_from('<i',d,o)[0]
    nv=I(0); o=4+(nv+31)//32*4; ni=I(o); mi=np.unpackbits(np.frombuffer(d,'u1',(ni+31)//32*4,o+4),bitorder='little')[:ni].astype(bool); o+=4+(ni+31)//32*4
    vi=np.full(ni,-1); vi[mi]=np.frombuffer(d,'<i4',int(mi.sum()),o); o+=4*int(mi.sum())
    ne=I(o); o+=4; me=int(np.unpackbits(np.frombuffer(d,'u1',(ne+31)//32*4,o),bitorder='little')[:ne].sum()); o+=(ne+31)//32*4+8*me
    np_=I(o); o+=4; mp=np.unpackbits(np.frombuffer(d,'u1',(np_+31)//32*4,o),bitorder='little')[:np_].astype(bool); o+=(np_+31)//32*4
    pg=np.full(np_,0); pg[mp]=np.frombuffer(d,'<i4',2*int(mp.sum()),o)[1::2]; o+=8*int(mp.sum()); ng=I(o)
    m=d.find(b'ImportedMaterialSlotName\0'); m=m+25+8; ch=I(m); m+=4; es=I(m); names=[]; m+=4
    for _ in range(max(es,0) if es<64 else 0): l=I(m); names.append(d[m+4:m+3+l].decode('latin1')); m+=4+l
    L=len(d); nt=None
    for q in range(max(0,L-4-17*np_-400),L-24,1):
        n=I(q)
        if n>0 and L-(q+4+(n+31)//32*4+16*n) in (0,4,8): nt=n; T=np.frombuffer(d,'<i4',4*n,q+4+(n+31)//32*4).reshape(-1,4); break
    assert nt,(L,np_)
    P=attr(d,b'Position','<f4',3)[0]; N=attr(d,b'Normal','<f4',3)[0]; UV=attr(d,b'TextureCoordinate','<f4',2)[0]
    c=lambda v:np.stack([-v[:,1],v[:,2],v[:,0]],1)
    P=c(P[np.maximum(vi,0)])/100; N=c(N); F=T[:,:3].astype(np.int64); g=pg[T[:,3]]
    fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); bad=(fn*N[F].sum(1)).sum(1)<0; F[bad]=F[bad][:,[0,2,1]]
    return dict(P=P,N=N,UV=UV,F=F,g=g,names=names or ['0'],slots=[x[1] for x in a.imports if x[0].startswith('Material')])


def skinned(f, lod=0):
    """a mesh on joints, its corners as the editor keeps them"""
    a=Asset(f); e=next(e for e in a.exports if e[0]=='SkeletalMesh'); b=a.b; of,sz=e[2],e[3]
    I=lambda o:struct.unpack_from('<i',b,o)[0]
    secs=[]; ti=0; vb=0; at=of; lods=[]
    while True:
        def good(o,c):
            v=np.frombuffer(b,'<f4',min(c,400)*31,o).reshape(-1,31)
            with np.errstate(all='ignore'): return np.mean(np.abs(np.linalg.norm(v[:,9:12],axis=1)-1)<.03)>.6 and np.abs(v[:,:3]).max()<3000
        def find(ti,vb,at,limit):
            for m in re.finditer(b'(?s)(?=(..)'+re.escape(struct.pack('<i',ti*3))+b'(....)\0{4}[\0\1][\0\1]...'+re.escape(struct.pack('<i',vb))+b'(....))',b[at:limit]):
                mat=struct.unpack('<H',m[1])[0]; nt=struct.unpack('<i',m[2])[0]; c=struct.unpack('<i',m[3])[0]; o=at+m.start()+27
                if mat<64 and 0<nt<4e5 and 0<c<=nt*3 and o+c*124<=of+sz and good(o,c): return [o,c,124,vb,mat,nt]
        s=find(ti,vb,at,of+sz) if ti==0 else find(ti,vb,at,min(of+sz,at+3000000))
        z=find(0,0,at,of+sz) if ti else None
        if ti and (s is None or (z and z[0]<s[0])): lods.append(secs); break
        if s is None: break
        secs.append(s); ti+=s[5]; vb+=s[1]; at=s[0]+s[1]*124
    lods.append([z]) if z else None
    L=lods[lod]; nv=sum(s[1] for s in L)
    last=L[-1]; lo=last[0]+last[1]*last[2]; hi=lods[lod+1][0][0] if lod+1<len(lods) else of+sz
    # index buffer
    want=None; arr=None
    for al in range(4):
        v=np.frombuffer(b,'<u4',(min(hi,lo+int(4e7))-lo-al)//4,lo+al); 
        cand=np.nonzero((v[:min(len(v),2000000)]>=nv*0.8)&(v[:min(len(v),2000000)]<nv*12)&(v[:min(len(v),2000000)]%3==0))[0]
        for k in cand[:4000]:
            n=int(v[k]); w=v[k+1:k+1+n]
            if len(w)==n and w[:300].max()<nv and w.max()==nv-1: arr=w.reshape(-1,3).astype(np.int64); break
        if arr is not None: break
    assert arr is not None,'no indices '+f
    # materials in order of slots
    names={-i-1:m[1] for i,m in enumerate(a.imports) if m[0].startswith('Material')}
    slots=[]; o=of
    head=b[of:L[0][0]]
    pos=[]
    for al in range(4):
        v=np.frombuffer(head,'<i4',(len(head)-al)//4,al)
        pos+=[(al+4*int(k),int(v[k])) for k in np.nonzero(np.isin(v,list(names)))[0]]
    pos.sort(); ds=np.diff([p[0] for p in pos]) if len(pos)>1 else [0]
    parts=[]; ti=0
    dt=np.dtype([('p','<f4',3),('tx','<f4',3),('ty','<f4',3),('n','<f4',4),('uv','<f4',(4,2)),('c','u1',4),('b','<u2',12),('w','u1',12)])
    V=np.concatenate([np.frombuffer(b,dt,s[1],s[0]) for s in L])
    which=np.concatenate([np.full(s[1],i) for i,s in enumerate(L)])
    p=V['p']/100; P=np.stack([-p[:,1],p[:,2],p[:,0]],1); n=V['n'][:,:3]; N=np.stack([-n[:,1],n[:,2],n[:,0]],1); tx=V['tx']; TX=np.stack([-tx[:,1],tx[:,2],tx[:,0]],1)
    mats=[]
    for i,s in enumerate(L):
        bi,nt=s[4],s[5]
        assert bi is not None,(f,i,ti,b[o-46:o].hex())
        mats.append(bi); parts.append((bi,ti,ti+nt)); ti+=nt
    F=arr
    fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); s=(fn*N[F].sum(1)).sum(1); flip=np.median(np.sign(s))<0
    if flip: F=F[:,[0,2,1]]; fn=-fn
    bad=(fn*N[F].sum(1)).sum(1)<0; F=F.copy(); F[bad]=F[bad][:,[0,2,1]]
    return dict(P=P,N=N,T=TX,TW=V['n'][:,3],UV=V['uv'],C=V['c'],bone=V['b'][:,0],sec=which,F=F,parts=parts,slots=[names[p[1]] for p in pos],spos=[p[0] for p in pos],lods=[[sum(s[1] for s in l)] for l in lods],asset=a)


def read(name):
    """corners P, normals N, places UV on the pictures, triangles F, the material g of each and their names"""
    p = HOME + name + '.uasset'
    try: return static(p)
    except Exception: m = skinned(p)
    m['g'] = np.concatenate([np.full(b - a, s) for s, a, b in m['parts']]); m['names'] = m['slots']; m['UV'] = m['UV'][:, 0]
    return m


_pictures = {}
def picture(name):
    """RGB 0..1 of a texture"""
    if name in _pictures: return _pictures[name]
    a = Asset(HOME + name + '.uasset'); best = None; flat = blob(a)
    for b in [a.b, *flat]:
        for m in re.finditer(b'\x89PNG\r\n\x1a\n', b):
            try: im = Image.open(io.BytesIO(b[m.start():])); im.load()
            except Exception: continue
            if best is None or im.size[0] > best.size[0]: best = im
    if best is None or best.size[0] <= 256:
        for d in flat:
            for s in (4096, 2048, 1024, 512, 256):
                if len(d) in (s * s * 4, sum((s >> k) ** 2 * 4 for k in range(20) if s >> k)): best = Image.fromarray(np.frombuffer(d, 'u1', s * s * 4).reshape(s, s, 4))
    assert best is not None, name
    # red and blue lie the other way round
    t = np.array(best.convert('RGB') if best.mode not in ('RGB', 'RGBA') else best)[..., :3]
    if best.mode in ('RGB', 'RGBA'): t = t[..., ::-1]
    _pictures[name] = t.astype('f4') / 255
    return _pictures[name]


SPOTS = np.array([[1 / 3] * 3, [.6, .2, .2], [.2, .6, .2], [.2, .2, .6], [.45, .45, .1], [.1, .45, .45], [.45, .1, .45]], 'f4')
def sample(name, uv, F):
    """what a picture shows on each triangle"""
    t = picture(name); H, W = t.shape[:2]; q = np.einsum('kj,fjc->fkc', SPOTS, uv[F]) % 1
    return np.median(t[(q[..., 1] * H).astype(int) % H, (q[..., 0] * W).astype(int) % W], axis=1)
