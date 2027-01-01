"""Depth Anything 3 mono large (Apache-2.0) over the whole figure and close pieces of the photograph: da3.py name... -> out/<name>-depth.npz (in pixels of the photo)"""
import resource,atexit; atexit.register(lambda:print('peak',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,'MB',flush=True))
import sys,types,os,time,json; from pathlib import Path
import numpy as np,cv2,torch
torch.set_grad_enabled(False); torch.set_num_threads(int(os.environ.get('T','5')))
S=Path.home()/'.cache/tw-scratch/ml'; R=S/'src/da3/src/depth_anything_3'; sys.dont_write_bytecode=True
class Dict(dict):
    __getattr__=dict.get; __setattr__=dict.__setitem__
sys.modules['addict']=types.SimpleNamespace(Dict=Dict)
for n,p in (('depth_anything_3',R),('depth_anything_3.model',R/'model')):
    m=types.ModuleType(n); m.__path__=[str(p)]; sys.modules[n]=m
from depth_anything_3.model.dinov2.dinov2 import DinoV2
from depth_anything_3.model.dpt import DPT
from safetensors import safe_open
c=json.load(open(S/'da3/config.json'))['config']; f=lambda d:{k:v for k,v in d.items() if k!='__object__'}
class Net(torch.nn.Module):
    def __init__(s): super().__init__(); s.net=DinoV2(**f(c['net'])); s.head=DPT(**f(c['head']))
from accelerate import init_empty_weights
with init_empty_weights(): N=Net()
w=safe_open(S/'da3/model.safetensors','pt'); keys=set(w.keys()); own=dict(N.state_dict()); pre='model.' if any(k.startswith('model.') for k in keys) else ''
nm=lambda k:'model.'+(('backbone.'+k[4:]) if k.startswith('net.') else k)
sd={k:w.get_tensor(nm(k)).float() for k in own}; print('left over',[k for k in keys if k not in {nm(q) for q in own}][:4]); N.load_state_dict(sd,strict=True,assign=True); N.eval()
src=open('compose.py').read(); i=src.index('W={'); L='Statues_in_the_State_Hall_of_the_Austrian_National_Library_0%d.jpg'; names=eval(src[i+2:src.index('\n',i)],{'L':L})
def run(im,size):
    h,w=im.shape[:2]; k=size/max(h,w); H,W=(max(14,round(v*k/14)*14) for v in (h,w)); x=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC)[...,::-1].astype('f4')/255
    x=torch.tensor(((x-[.485,.456,.406])/[.229,.224,.225]).astype('f4')).permute(2,0,1)[None,None]
    t=time.time(); feats=N.net(x); feats=feats[0] if isinstance(feats,tuple) else feats; o=N.head(feats,H,W,patch_start_idx=0); d=o['depth'].float().numpy().reshape(H,W); print(H,W,round(time.time()-t,1),'s',flush=True); return d
for n in sys.argv[1:]:
    im=cv2.imread('p/'+names[n.removesuffix('-h')]); M=np.load(f'cut/{n}-M.npy'); H,W=im.shape[:2]
    # the figure fills 0.9 of 1024: its box in the photo
    A=cv2.invertAffineTransform(M); q=cv2.imread(f'cut/{n}.png',0)<250; y,x=np.where(q); p=A@np.array([[x.min(),x.max()],[y.min(),y.max()],[1,1]]); x0,x1,y0,y1=p[0,0],p[0,1],p[1,0],p[1,1]; h=y1-y0; print(n,im.shape,np.round([x0,x1,y0,y1]))
    out={}
    def piece(tag,a,b,c_,d_,size):
        a,c_=max(0,int(a)),max(0,int(c_)); b,d_=min(W,int(b)),min(H,int(d_)); out[tag]=run(im[c_:d_,a:b],size); out[tag+'-box']=np.array([a,b,c_,d_])
    m=.04*h; piece('all',x0-m,x1+m,y0-m,y1+m,1204)
    if n.endswith('-h'):
        piece('head',x0+.18*(x1-x0),x1-.18*(x1-x0),y0-.03*h,y0+.72*h,1008); piece('p0',x0-m,x1+m,y0+.5*h,y0+1.03*h,1008)
    else:
        hx=np.where(q[int(y.min()):int(y.min()+.16*np.ptp(y))].any(0))[0]; hx=(hx.min()+hx.max())/2; hx=(A@[hx,y.min(),1])[0]
        piece('head',hx-.14*h,hx+.14*h,y0-.03*h,y0+.25*h,812)
        for i,(u,v) in enumerate(((.12,.5),(.36,.74),(.62,1.03))): piece(f'p{i}',x0-m,x1+m,y0+u*h,y0+v*h,1008)
    np.savez_compressed(f'out/{n}-depth.npz',**out)
