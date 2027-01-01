"""CPU implementation of Stable-X YOSO v1.8.1 using stock Diffusers."""
import torch,cv2,numpy as np,json,time,hashlib,gc
from pathlib import Path
from diffusers import AutoencoderKL,ControlNetModel,UNet2DConditionModel
import config as cfg
import os
from safetensors import safe_open
from accelerate import init_empty_weights
torch.set_num_threads(5)
torch.set_num_interop_threads(1)
torch.set_grad_enabled(False)
cv2.setNumThreads(1)
folder=Path(os.environ['YOSO'])
dst=Path('pilot')
dtype=torch.bfloat16
digests = {
    'controlnet':'21480dc74282a13d663da0afaf4b454d03b469045742560cf3f5e9527cd98361',
    'unet':'ac542d8fe8e94768c005445c75fd1105b33a1d4064c90b63fb39f4770396bdf1',
    'vae':'3e4c08995484ee61270175e9e7a072b66a6e4eeb5f0c266667fe1f45b90daf9a',
}


def read_weight(path,key,param,dtype):
    cache=Path(os.environ.get('BF16','bf16'))/'yoso'/path.parent.name
    cache.mkdir(parents=True,exist_ok=True)
    file=cache/key
    if not file.exists():
        with safe_open(path,framework='pt',device='cpu') as f:
            w=f.get_tensor(key)
            assert w.shape==param.shape
            w=w.to(dtype=dtype)
            tmp=file.with_name(key+f'.{os.getpid()}.partial')
            w.view(torch.int16).numpy().tofile(tmp)
            tmp.replace(file)
    assert file.stat().st_size==2*param.numel()
    return torch.from_file(str(file),shared=False,size=param.numel(),dtype=dtype).reshape(param.shape)


def load(cls,name):
    file=folder/name/'diffusion_pytorch_model.fp16.safetensors'
    digest=digests[name]
    with file.open('rb') as f: assert hashlib.file_digest(f,'sha256').hexdigest()==digest
    with init_empty_weights():model=cls.from_config(cls.load_config(folder/name))
    for key,param in list(model.named_parameters()):
        w=read_weight(file,key,param,dtype)
        sub,attr=key.rsplit('.',1)
        setattr(model.get_submodule(sub),attr,torch.nn.Parameter(w,requires_grad=False))
    return model.eval()

names=list(cfg.boxes)+list(cfg.secondary)
empty=torch.zeros(1,257,1024,dtype=dtype)


def ctrl(net,z):
    # The reference ControlNetVAEModel skips the conditioning path and
    # returns the raw block residuals without the zero convolutions.
    emb=net.time_embedding(net.time_proj(torch.tensor([0])).to(dtype))
    h=net.conv_in(z)
    skip=(h,)
    for block in net.down_blocks:
        kw=dict(encoder_hidden_states=empty) if getattr(block,'has_cross_attention',False) else {}
        h,res=block(hidden_states=h,temb=emb,**kw)
        skip+=res
    return skip,net.mid_block(h,emb,encoder_hidden_states=empty)


def dump(n,**kw):
    path=dst/(n+'.npz')
    with path.with_suffix('.tmp').open('wb') as f:np.savez(f,**{k:x.float().numpy() for k,x in kw.items()})
    path.with_suffix('.tmp').replace(path)


def read(n):return [torch.from_numpy(x).to(dtype) for x in np.load(dst/(n+'.npz')).values()]
for stage,kind,cls in [('enc','vae',AutoencoderKL),('ctrl','controlnet',ControlNetModel),('pred','unet',UNet2DConditionModel),('dec','vae',AutoencoderKL)]:
    net=None
    for k in names:
        path=dst/(k+'-normal.npy')
        if path.exists() or (dst/(k+stage+'.npz')).exists():continue
        start=time.time()
        if net is None:net=load(cls,kind)
        if stage=='enc':
            img=cv2.imread(str(dst/(k+'.png')))[:,:,::-1]
            side=320 if 'face' in k else 512
            img=cv2.resize(img,(side,side),interpolation=cv2.INTER_AREA)
            x=torch.tensor(img.transpose(2,0,1).copy()[None],dtype=dtype)/127.5-1
            dump(k+stage,x=net.encode(x).latent_dist.mode()*net.config.scaling_factor)
        elif stage=='ctrl':
            skip,mid=ctrl(net,read(k+'enc')[0])
            dump(k+stage,mid=mid,**{f'r{i}':h for i,h in enumerate(skip)})
        elif stage=='pred':
            mid,*skip=read(k+'ctrl')
            pred=net(read(k+'enc')[0],0,encoder_hidden_states=empty,down_block_additional_residuals=tuple(skip),mid_block_additional_residual=mid).sample
            dump(k+stage,x=pred)
        else:
            x=net.decode(read(k+'pred')[0]/net.config.scaling_factor).sample.float()
            x=torch.nn.functional.normalize(x,dim=1)[0].permute(1,2,0).numpy()
            assert np.isfinite(x).all()
            np.save(path,x)
            cv2.imwrite(str(path.with_suffix('.png')),((1+x[:,:,::-1])*127.5).astype('u1'))
        print(k,stage,time.time()-start,flush=True)
    del net
    gc.collect()
