# stone for the castle's walls (layer 14) and one strip of five ground photographs: brightness as a ratio in red, slope in green and blue
import sys;sys.path.insert(0,sys.argv[1])
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
ph,tex=sys.argv[2:4];N=1024
def rd(f):return np.asarray(Image.open(f).convert('RGB').resize((N,N),Image.LANCZOS),np.float32)/255
lin=lambda c:np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)
c,nm,ro=(rd(f'{ph}/rustic_stone_wall_{k}_1k.jpg') for k in('diff','nor_gl','rough'));l=lin(c);low=np.stack([gaussian_filter(l[...,k],N/7,mode='wrap') for k in range(3)],-1);m=l.mean((0,1));r=l/m*(m/low)**.55;r/=r.mean((0,1));v=np.clip(r*.30,0,1);s=np.where(v<.0031308,v*12.92,1.055*v**(1/2.4)-.055)
Image.fromarray((s*255+.5).astype('u1')).save(f'{tex}/w14_c.jpg',quality=84,subsampling=1);Image.fromarray((np.dstack([nm[...,0],nm[...,1],ro[...,1]])*255+.5).astype('u1')).save(f'{tex}/w14_n.jpg',quality=84,subsampling=0);print('mean',m,'rough',ro.mean())
L=[(f'{tex}/asphalt_04',.8),(f'{tex}/square_cobblestone',.6),(f'{tex}/leafy_grass',.6),(f'{ph}/rock_face_03',.6),(f'{ph}/aerial_rocks_02',.3)];out=[]
for f,flat in L:
    a=f.startswith(tex);c=rd(f+('_c.jpg' if a else '_diff_1k.jpg'));nm=rd(f+('_n.jpg' if a else '_nor_gl_1k.jpg'));y=lin(c)@np.array([.3,.6,.1],np.float32);lo=gaussian_filter(y,N/6,mode='wrap');r=y/y.mean()*(y.mean()/lo)**flat;r/=r.mean();out.append(np.dstack([np.sqrt(np.clip(r*.25,0,1)),nm[...,0],nm[...,1]]));print(f[-24:],(r>4).mean().round(4))
im=(np.concatenate(out,0)*255+.5).astype('u1');Image.fromarray(im).save(f'{tex}/castle_ground.jpg',quality=84,subsampling=0)
import os;print(im.shape,[os.path.getsize(f'{tex}/{f}')//1024 for f in('w14_c.jpg','w14_n.jpg','castle_ground.jpg')])
