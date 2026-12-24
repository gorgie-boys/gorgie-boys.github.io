# leaf clusters for the trees, built from the photographed leaves: four on one sheet. Red is how light each leaf is; green and blue are
# which way it leans, so every leaf catches the sun for itself; the last channel is its outline.
import sys,math,random
sys.path.insert(0,sys.argv[1])
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import numpy as np
G=sys.argv[2];src=Image.open(G+'/tex/leaf.png').convert('RGBA');random.seed(5)
C=512;out=Image.new('RGBA',(1024,1024),(0,0,0,0))
# the photographed sycamore leaves, cut out, in grey (the colour is put on in the game)
def grey(im):
    a=np.asarray(im).astype(float);l=a[...,0]*.30+a[...,1]*.60+a[...,2]*.10;m=a[...,3]>200;mu=l[m].mean();l=np.clip((l-mu)*1.25+128,10,245);b=np.stack([l,l,l,a[...,3]],-1);return Image.fromarray(b.astype('uint8'),'RGBA')
syc=[]
for j in(0,1):
    for i in(0,1):
        q=src.crop((i*512,j*512,i*512+512,j*512+512));q=q.crop(q.getbbox());syc.append(grey(q))
_m=src.crop((0,0,512,512));_a=np.asarray(_m)[...,3];_b=max(((x,y) for x in range(60,300,8) for y in range(60,300,8) if (_a[y:y+130,x:x+130]>250).all()),key=lambda p:-abs(p[0]-160)-abs(p[1]-150));tex=grey(_m.crop((_b[0],_b[1],_b[0]+130,_b[1]+130)))  # the middle of a real leaf, for its veins and skin
def ovate(w,h,tip,ser,veins):
    S=360;im=Image.new('L',(S,S),0);d=ImageDraw.Draw(im);P=[];n=64
    for s in(-1,1):
        r=range(n+1) if s<0 else range(n,-1,-1)
        for k in r:
            t=k/n;y=S*.96-t*S*.92;f=(math.sin(math.pi*min(1,t**tip))**.8)*w*(1+ser*((k%4)-1.5)/6);P.append((S/2+s*f*S/2,y))
    d.polygon(P,fill=255);t=tex.resize((S,S)).convert('L');t=np.asarray(t).astype(float);x=np.linspace(-1,1,S)[None,:];t=t*(1-.10*np.sign(x)*.8)
    v=Image.new('L',(S,S),0);d=ImageDraw.Draw(v);d.line([(S/2,S*.97),(S/2,S*.05)],fill=255,width=5)
    for k in range(1,veins):
        y=S*.93-k/veins*S*.84
        for s in(-1,1):d.line([(S/2,y),(S/2+s*w*S*.46,y-S*.15)],fill=150,width=3)
    v=np.asarray(v.filter(ImageFilter.GaussianBlur(1.2))).astype(float);t=np.clip(t+v*.22,0,255);a=im.filter(ImageFilter.GaussianBlur(.8));r=Image.merge('RGBA',[Image.fromarray(t.astype('uint8'))]*3+[a]);return r.resize((int(S*h),S)) if h!=1 else r
lime=[ovate(.92,1,.72,.10,7),ovate(.86,1,.76,.08,7)];fine=[ovate(.62,1,.85,.14,8),ovate(.56,1,.9,.12,8)];ivy=[ovate(.8,1,.6,.0,5),syc[0]]
def cluster(leaves,n,s0,s1,shape,twig,seed):
    random.seed(seed);S=C*2;im=Image.new('RGBA',(S,S),(0,0,0,0));nm=Image.new('RGB',(S,S),(128,128,128));d=ImageDraw.Draw(im)
    # a few twigs behind
    for k in range(twig):
        a=random.uniform(0,6.28);p=(S/2,S/2);x,y=p
        for m in range(6):
            a+=random.uniform(-.35,.35);q=(x+math.cos(a)*S*.075,y+math.sin(a)*S*.075);d.line([(x,y),q],fill=(44,44,44,255),width=9-m);x,y=q
    P=[]
    while len(P)<n:
        a=random.uniform(0,6.28);r=math.sqrt(random.random())*(.395+.045*math.sin(a*3+seed)+.035*math.sin(a*5+seed*2));r*=1.13 if random.random()<.16 else 1;P.append((S/2+math.cos(a)*r*S,S/2+math.sin(a)*r*S*shape,r))
    for k,(x,y,r) in enumerate(P):
        t=k/n;l=random.choice(leaves);s=random.uniform(s0,s1)*S;w=int(s*l.width/l.height);w3,h3=max(4,int(w*random.uniform(.55,1))),int(s*random.uniform(.8,1));an=random.uniform(0,360);q=l.resize((w3,h3),Image.LANCZOS).rotate(an,expand=True,resample=Image.BICUBIC)
        b=(.36+.76*t**.9)*random.uniform(.74,1.24);A=np.asarray(q).astype(float);A[...,:3]=np.clip(A[...,:3]*b,0,255);q=Image.fromarray(A.astype('uint8'),'RGBA')
        # the shadow each leaf throws on those behind it
        pad=24;w2,h2=q.width+2*pad,q.height+2*pad;o=(int(x-w2/2),int(y-h2/2));o=(max(0,min(S-w2,o[0])),max(0,min(S-h2,o[1])));bx=(o[0],o[1],o[0]+w2,o[1]+h2);reg=im.crop(bx)
        al=Image.new('L',(w2,h2),0);al.paste(q.getchannel('A').point(lambda v:int(v*.45)),(pad+7,pad+10));al=ImageChops.multiply(al.filter(ImageFilter.GaussianBlur(5)),reg.getchannel('A'));sh=Image.new('RGBA',(w2,h2),(0,0,0,0));sh.putalpha(al);reg=Image.alpha_composite(reg,sh)
        lf=Image.new('RGBA',(w2,h2),(0,0,0,0));lf.paste(q,(pad,pad));reg=Image.alpha_composite(reg,lf);im.paste(reg,bx[:2])
        # the way it leans, and the two halves folded a little along the middle
        fo=Image.fromarray(np.repeat((128+52*np.tanh(np.linspace(-3.2,3.2,w3)))[None,:],h3,0).astype('uint8')).rotate(an,expand=True,resample=Image.BICUBIC,fillcolor=128);fo=(np.asarray(fo.resize(q.size)).astype(float)-128)/127;th=random.uniform(0,6.283);ti=.12+.72*random.random()**.8;R3=math.radians(an);nx=math.cos(th)*ti+fo*math.cos(R3);ny=math.sin(th)*ti+fo*math.sin(R3)
        mm=np.stack([np.full_like(nx,128),np.clip(nx*127+128,2,253),np.clip(ny*127+128,2,253)],-1).astype('uint8');nm.paste(Image.fromarray(mm,'RGB'),(o[0]+pad,o[1]+pad),q.getchannel('A').point(lambda v:255 if v>110 else 0))
    k=np.asarray(im.resize((C,C),Image.LANCZOS)).copy();q=np.asarray(nm.resize((C,C),Image.BOX));k[...,1:3]=q[...,1:3];return Image.fromarray(k,'RGBA')
cells=[cluster(syc,230,.088,.135,.98,8,1),cluster(lime,390,.058,.090,.98,9,2),cluster(fine,560,.046,.070,.98,10,3),cluster(ivy,620,.055,.085,1.0,2,4)]
for i,c in enumerate(cells):out.paste(c,((i%2)*C,(i//2)*C))
lean=np.asarray(out)[...,1:3].copy()
# no dark rims in the smaller copies: let the grey run out under the see-through parts
A=np.asarray(out).astype(float);al=A[...,3:4]/255;l=A[...,:1]
for rad in(3,9,27,60):
    f=lambda z:np.asarray(Image.fromarray(np.clip(z[...,0],0,255).astype('uint8')).filter(ImageFilter.GaussianBlur(rad))).astype(float)[...,None]
    w=f(al*255)/255;v=f(l*al)/np.maximum(w,1e-3);l=np.where(al>.02,l,np.where(w>.004,v,l));al=np.where(al>.02,al,np.where(w>.004,.0201,al))
print('mean grey in leaf',(A[...,0]*(A[...,3]>128)).sum()/(A[...,3]>128).sum(),'cover',[(np.asarray(c)[...,3]>110).mean().round(2) for c in cells])
ln=np.where(A[...,3:4]>8,lean,128);o=np.concatenate([np.clip(l,0,255),ln,A[...,3:4]],-1).astype('uint8');Image.fromarray(o,'RGBA').save(G+'/tex/leaves.png',optimize=True)
b=Image.new('RGBA',(1024,1024),(190,200,215,255));b.alpha_composite(Image.fromarray(o,'RGBA'));b.convert('RGB').resize((900,900)).save(sys.argv[3],quality=88)
