"""from the latent to a mesh: dec.py name tokens steps [res=320]; grid refined near the surface; keeps its progress"""
import runpy, sys
A=sys.argv[1:]; sys.argv=[sys.argv[0],'lib','x']
g=runpy.run_path('sg.py'); globals().update({k:g[k] for k in ('np','torch','load','save','O','SG','bf','time','os')})
from triposg.models.autoencoders import TripoSGVAEModel
from skimage.measure import marching_cubes
import trimesh; from scipy.ndimage import zoom,maximum_filter,minimum_filter
import resource,atexit; atexit.register(lambda:print('peak',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,'MB',flush=True))
def say(w): print(w,open('/proc/self/status').read().split('VmRSS:')[1].split('kB')[0].strip(),'kB, most',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,flush=True)
name,tok,steps=A[:3]; R=int(A[3]) if len(A)>3 else 320; secs=float(os.environ.get('SECS','200')); t0=time.monotonic(); src=O/f'{name}-{tok}-{steps}.npz'
dt=torch.float32; vae=load(TripoSGVAEModel,'vae',bf).float(); z=vae.post_quant(torch.tensor(np.load(src)['x'],dtype=dt)); cache=None; say('model'); prog=O/f'{name}-{tok}-{steps}-field.npz'
st=dict(np.load(prog)) if prog.exists() else None
from scipy.ndimage import binary_dilation
B=np.ones((3,3,3),bool); L=[R//4,R//2,R]; n=int(os.environ.get('N','4096'))
def near(f,k): return binary_dilation((minimum_filter(f,2)<=0)&(maximum_filter(f,2)>=0),B,iterations=k)
if st is not None: field,known,r0=st['field'],st['known'],int(st['r'])
else: field=known=None; r0=0
for r in L:
    if r<r0: continue
    if r>r0:
        if field is None: field=np.zeros((r+1,)*3,'f4'); known=np.zeros_like(field,bool); first=np.ones_like(known)
        else: field=zoom(field,(r+1)/(r//2+1),order=1); known=np.zeros_like(field,bool); first=near(field,2)
    else: first=near(field,2) if known.any() and r>L[0] else ~known
    while True:
        ijk=np.argwhere(first&~known); print(r,len(ijk),flush=True)
        if len(ijk)<700: break
        for off in range(0,len(ijk),n):
            p=ijk[off:off+n]; q=vae.embedder(torch.tensor((p/r-.5)*2.1,dtype=torch.float32)[None]).to(dt); y,cache=vae.decoder(z,q,cache); field[tuple(p.T)]=y.float().numpy().reshape(-1); known[tuple(p.T)]=True
            if off in (0,n*4): say('chunk')
            if time.monotonic()-t0>secs: save(prog,r=r,field=field,known=known); print('later',flush=True); sys.exit(3)
        say('round'); first=near(field,1); say('near')
    r0=r
del vae,z,cache; say('end'); np.savez_compressed(O/f'{name}-{tok}-{steps}-field.npz',field=field.astype('f2'),known=known,r=R)
print('field done',flush=True)
