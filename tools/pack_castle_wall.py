# tones down the fresh white pointing in the castle-wall picture, so old joints read as old
import sys;sys.path.insert(0,sys.argv[1])
import numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
T=sys.argv[2];a=np.asarray(Image.open(f'{T}/w7_c.jpg').convert('RGB')).astype(float)/255
l=np.where(a<.04045,a/12.92,((a+.055)/1.055)**2.4);Y=l@[.3,.6,.1];m=Y.mean();print('mean',m,'p50',np.percentile(Y,50),'p95',np.percentile(Y,95))
sat=(l.max(2)-l.min(2))/(l.max(2)+1e-4);j=np.clip((Y/m-1.25)/.8,0,1)*np.clip((.42-sat)/.2,0,1);j=nd.gaussian_filter(j,.8)
g=np.array([.92,.86,.76]);g=g/ (g@[.3,.6,.1])*m*.92          # the joint's own colour: old lime, sand and dirt
n=nd.gaussian_filter(np.random.default_rng(3).random(Y.shape),1.2);n=(n-n.mean())/n.std()
o=l*(1-j[...,None]*.88)+(g*(1+.16*n[...,None]))*j[...,None]*.88
o=o*(l.reshape(-1,3).mean(0).mean()/o.reshape(-1,3).mean(0).mean());o=np.clip(o,0,1);s=np.where(o<.0031308,o*12.92,1.055*o**(1/2.4)-.055)
im=Image.fromarray((s*255+.5).astype('u1'));im.save(sys.argv[3],quality=88)
b=Image.new('RGB',(1600,800));b.paste(Image.open(f'{T}/w7_c.jpg').convert('RGB').resize((800,800)),(0,0));b.paste(im.resize((800,800)),(800,0));b.save('shots12/_w7.jpg',quality=88);print(im.size)
