"""Packs the wall photographs into matching pairs: colour as a ratio to the wall's own average (so each building can be tinted to a real stone colour), and normal xy + roughness."""
import sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
src,out=sys.argv[1:3]
L=[('medieval_blocks_03',.5,1),('large_sandstone_blocks_01',.5,1),('sandstone_blocks_08',.3,1),('sandstone_blocks_05',.7,1),('large_sandstone_blocks',.4,(.135,.862)),('seaworn_stone_tiles',.6,1),('old_stone_wall',.6,1),('castle_wall_varriation',.5,1),('plaster_stone_wall_02',.5,1),('stone_wall_03',.7,1),('plastered_wall',.8,1),('church_bricks_03',.6,1),('brick_wall_006',.6,1),('stone_wall_05',.6,1)]
N=1024
def rd(n,k,crop):
    im=Image.open(f'{src}/{n}_{k}.jpg').convert('RGB')
    if crop!=1:im=im.crop((0,int(im.height*crop[0]),im.width,int(im.height*crop[1])))
    return np.asarray(im.resize((N,N),Image.LANCZOS),np.float32)/255
for i,(n,flat,crop) in enumerate(L):
    c=rd(n,'diff',crop);lin=np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4);a=rd(n,'arm',crop);nm=rd(n,'nor_gl',crop)
    lin=lin*(a[...,:1]**.8);low=np.stack([gaussian_filter(lin[...,k],N/7,mode='wrap') for k in range(3)],-1);m=lin.mean((0,1));r=lin/m*(m/low)**flat;r/=r.mean((0,1))
    v=np.clip(r*.30,0,1);s=np.where(v<.0031308,v*12.92,1.055*v**(1/2.4)-.055)
    Image.fromarray((s*255+.5).astype(np.uint8)).save(f'{out}/w{i}_c.jpg',quality=84,subsampling=1)
    Image.fromarray((np.dstack([nm[...,0],nm[...,1],a[...,1]])*255+.5).astype(np.uint8)).save(f'{out}/w{i}_n.jpg',quality=84,subsampling=0);print(i,n,(m*255).astype(int),(r>3.3).mean().round(4),a[...,1].mean().round(2))
for k in('diff','nor_gl','arm'):
    im=Image.open(f'{src}/roof_slates_03_{k}.jpg').convert('RGB');im=im.crop((0,int(im.height*.082),im.width,im.height)).resize((N,N),Image.LANCZOS)
    if k=='arm':g=im.split()[1];im=Image.merge('RGB',im.split())
    im.save(f'{out}/slates_{dict(diff="c",nor_gl="n",arm="r")[k]}.jpg',quality=85)
