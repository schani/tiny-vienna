"""TripoSG (MIT) on the processor, in portions: sg.py encode|flow|decode name [tokens steps seconds]; weights and helpers of ../photo3d are only read"""
import resource,atexit; atexit.register(lambda:print('peak',resource.getrusage(resource.RUSAGE_SELF).ru_maxrss//1024,'MB',flush=True))
import sys, os, time, runpy, resource
from pathlib import Path
import numpy as np, torch
from PIL import Image
H=Path.home()/'.cache/tw-scratch'; SG=H/'photo3d/sg'; sys.path.insert(0,str(H/'photo3d/sg-source')); O=H/'prunksaal/stat/out'; C=H/'prunksaal/stat/cut'
torch.set_grad_enabled(False); torch.set_num_threads(int(os.environ.get('T','5')))
import torch.nn.functional as F
att=F.scaled_dot_product_attention
F.scaled_dot_product_attention=lambda q,k,v,*a,**kw: att(q.float(),k.float(),v.float(),*a,**kw).to(q.dtype)
bf=torch.bfloat16
def save(p,**k):
    t=p.with_suffix('.tmp'); 
    with t.open('wb') as f: np.savez(f,**k)
    os.replace(t,p)
def load(cls,folder,dtype=bf):
    from accelerate import init_empty_weights
    os.chdir(H/'photo3d'); rw=runpy.run_path('memory.py')['read_weight']; p=Path('sg')/folder/'diffusion_pytorch_model.safetensors'
    with init_empty_weights(): m=cls.from_config(cls.load_config(SG/folder))
    for n,q in list(m.named_parameters()):
        s,a=n.rsplit('.',1); u=m.get_submodule(s)
        if BITS and a=='bias' and isinstance(u,Q4): u.b=rw(p,n,q,dtype).float(); continue
        w=rw(p,n,q,dtype)
        if BITS and a=='weight' and isinstance(u,torch.nn.Linear) and w.shape[1]%32==0 and w.numel()>1e6 and 'blocks' in n:
            h,k=s.rsplit('.',1); setattr(m.get_submodule(h),k,Q4(w,None,BITS//4)); del w; continue
        setattr(u,a,torch.nn.Parameter(w,requires_grad=False))
    return m.eval()
class Q4(torch.nn.Module):
    """a layer in 4 bits per number, twice: the second holds what the first left over"""
    def __init__(self,w,bias,times):
        super().__init__(); self.O,self.I=w.shape; self.b=bias; self.P=[]; w=w.float()
        for _ in range(times):
            O,I=w.shape; g=w.reshape(O,I//32,32); m=g.gather(2,g.abs().argmax(2,keepdim=True)); s=(m/-8).to(bf).float(); s[s==0]=1e-9
            q=(torch.round(g/s)+8).clamp(0,15); w=(g-(q-8)*s).reshape(O,I); q=q.to(torch.uint8).reshape(O,I)
            self.P.append(torch._dyn_quant_pack_4bit_weight(((q[:,1::2]<<4)|q[:,0::2]).contiguous(),s.squeeze(2).to(bf).contiguous(),None,32,I,O))
    def forward(self,x):
        y=x.float().reshape(-1,self.I).contiguous(); r=sum(torch._dyn_quant_matmul_4bit(y,p,32,self.I,self.O) for p in self.P)
        if self.b is not None: r=r+self.b
        return r.reshape(*x.shape[:-1],self.O).to(x.dtype)
BITS=int(os.environ.get('BITS','0'))
what,name=sys.argv[1:3]; tokens,steps,secs=(int(x) for x in (sys.argv[3:6] if len(sys.argv)>5 else (2048,50,150))); ck=O/f'{name}-{tokens}-{steps}.npz'
if what=='encode':
    from transformers import BitImageProcessor,Dinov2Model
    pre=BitImageProcessor.from_pretrained(SG/'feature_extractor_dinov2'); m=Dinov2Model.from_pretrained(SG/'image_encoder_dinov2',torch_dtype=torch.float32,local_files_only=True).eval()
    x=pre(Image.open(C/f'{name}.png').convert('RGB'),return_tensors='pt').pixel_values; y=m(x).last_hidden_state.numpy(); save(O/f'{name}-dino.npz',y=y); print(name,x.shape,y.shape)
elif what=='flow':
    from triposg.models.transformers import TripoSGDiTModel
    from triposg.schedulers.scheduling_rectified_flow import RectifiedFlowScheduler
    r=dict(np.load(ck)) if ck.exists() else None; start=int(r['step']) if r else 0
    if start>=steps: sys.exit(0)
    t0=time.monotonic(); m=load(TripoSGDiTModel,'transformer'); print('loaded',round(time.monotonic()-t0),'s',flush=True)
    c=torch.tensor(np.load(O/f'{name}-dino.npz')['y'],dtype=bf); c=torch.cat([torch.zeros_like(c),c]); sch=RectifiedFlowScheduler.from_pretrained(SG/'scheduler'); sch.set_timesteps(steps,device='cpu')
    x=torch.from_numpy(r['x']) if r else torch.randn(1,tokens,64,generator=torch.Generator().manual_seed(int(os.environ.get('SEED','42'))))
    if start: sch._step_index=start
    if os.environ.get('TRY'):
        t1=time.monotonic(); p=m(x.expand(2,-1,-1).to(bf),sch.timesteps[start].expand(2),encoder_hidden_states=c,return_dict=False)[0].float(); a,b=p.chunk(2); np.savez(O/f"try-{os.environ['TRY']}.npz",p=p.numpy(),v=(a+7*(b-a)).numpy())
        print('try',BITS,'bits',round(time.monotonic()-t1,1),'s GB',round(resource.getrusage(0).ru_maxrss/1e6,1)); sys.exit(0)
    for i in range(start,steps):
        t1=time.monotonic(); t=sch.timesteps[i]; p=m(x.expand(2,-1,-1).to(bf),t.expand(2),encoder_hidden_states=c,return_dict=False)[0].float(); a,b=p.chunk(2); x=sch.step(a+7*(b-a),t,x,return_dict=False)[0]
        save(ck,step=i+1,x=x.numpy()); print(name,i+1,round(time.monotonic()-t1,1),'s std',round(x.std().item(),3),'GB',round(resource.getrusage(0).ru_maxrss/1e6,1),flush=True)
        if time.monotonic()-t0>secs and i+1<steps: sys.exit(3)
