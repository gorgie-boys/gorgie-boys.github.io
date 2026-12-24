"""Layer 13 of the walls: plain dressed sandstone, no joints. The grain and relief are a photograph of natural stone (Poly Haven rock_2, CC0)
with its moss and pits calmed down, and the fine level furrows a mason's drove leaves are laid over it.
usage: python -I pack_dressed.py <pylib> <folder with rock_2_c/n/r.jpg> <tex folder>"""
import sys;sys.path.insert(0,sys.argv[1])
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
src,out=sys.argv[2:4];N=1024
rd=lambda k:np.asarray(Image.open(f'{src}/rock_2_{k}.jpg').convert('RGB').resize((N,N),Image.LANCZOS),np.float32)/255
c=rd('c');lin=np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4);m=lin.mean((0,1));nn=rd('n')
# moss and pits: patch them with clean stone from elsewhere in the same photograph
from scipy.ndimage import maximum_filter,minimum_filter
g=lin@np.array([.3,.6,.1]);loc=gaussian_filter(g,4,mode='wrap')/gaussian_filter(g,70,mode='wrap');sd=gaussian_filter((g-gaussian_filter(g,5,mode='wrap'))**2,7,mode='wrap')**.5/g.mean()
bad=maximum_filter(((loc<.80)|(loc>1.30)|(sd>np.quantile(sd,.90))).astype(np.float32),21,mode='wrap');rough=nn.copy();ro0=rd('r')
for dy,dx in((311,470),(640,190),(150,760),(820,610),(480,900),(900,330),(230,100)):
    b2=np.roll(bad,(dy,dx),(0,1));take=gaussian_filter(((bad>0)&(b2==0)).astype(np.float32),3,mode='wrap')[...,None]*(bad[...,None]>0)
    lin=lin*(1-take)+np.roll(lin,(dy,dx),(0,1))*take;nn=nn*(1-take)+np.roll(nn,(dy,dx),(0,1))*take;ro0=ro0*(1-take)+np.roll(ro0,(dy,dx),(0,1))*take;bad=np.where((take[...,0]>.5),0,bad)
print('left',bad.mean().round(3));m=lin.mean((0,1))
blur=lambda s:np.stack([gaussian_filter(lin[...,k],s,mode='wrap') for k in range(3)],-1);low=blur(9)
wide=blur(60);r=(lin/low)*(low/wide)**.16;l=r@np.array([.3,.6,.1]);k=np.where(l<1,l**.62,1+(l-1)*.7);r=(1+(r/l[...,None]-1)*.5)*k[...,None]
rng=np.random.default_rng(7);f=lambda s:(lambda a:(a-a.mean())/a.std())(gaussian_filter(rng.standard_normal((N,N)),s,mode='wrap'))
y=np.arange(N)[:,None]/N;wob=f((26,60))*.35+f((5,34))*.22;ph=2*np.pi*(136*y+wob);amp=np.clip(.62+.38*f((30,70))+.25*f((4,24)),0,1.3)
fur=np.sin(ph)*amp;r*=(1+.022*fur)[...,None]
# the beds the stone was laid down in: faint level bands, some a touch rustier
bed=.014*f((3,70))+.022*f((12,110))+.030*f((45,60));rust=np.clip(f((9,160))-1.1,0,1.6)*.035;r*=(1+bed)[...,None];r*=1+rust[...,None]*np.array([.6,-.25,-1.1]);r/=r.mean((0,1))
v=np.clip(r*.30,0,1);s=np.where(v<.0031308,v*12.92,1.055*v**(1/2.4)-.055);Image.fromarray((s*255+.5).astype(np.uint8)).save(f'{out}/w13_c.jpg',quality=86,subsampling=1)
n=nn*2-1;pit=lambda a:a-gaussian_filter(a,12,mode='wrap')*.8
nx=pit(n[...,0])*.62;ny=pit(n[...,1])*.62+np.cos(ph)*amp*.16;ro=np.clip(ro0[...,1]*.5+.5,0,1)
Image.fromarray((np.dstack([nx*.5+.5,ny*.5+.5,ro]).clip(0,1)*255+.5).astype(np.uint8)).save(f'{out}/w13_n.jpg',quality=86,subsampling=0);print('mean',r.mean((0,1)),'spread',r.std().round(3))
