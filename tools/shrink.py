# Turns the full-size pictures in tex/ into the small ones the game really loads, in pix/ (and half as big again, for phones, in pix/m/).
#   python -I shrink.py <folder with Pillow> <game folder> [name …]      or, after props.mjs:      … props=<its list of pictures>
# colours (_c) and masks (_r) become WebP; bumps (_n) stay JPEG without colour thinning, because their colours are directions.
import sys,os,glob,time
sys.path.insert(0,sys.argv[1]);G=sys.argv[2]
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
CARS=[f'car_{k}_{s}' for k in 'abcdefg' for s in 'cm']
USED=CARS+['aerial_asphalt_01_c','asphalt_02_c',]+[f'{n}_{k}' for n in ['asphalt_04','concrete_pavement','corrugated_iron_02','leafy_grass','painted_metal_shutter','rock_2','slates','square_cobblestone','wood_planks_grey','bark_brown_02'] for k in 'cnr']+[f'w{i}_{k}' for i in range(15) for k in 'cn']+['knit_c','knit_n','rooms','goods','tags','damage','leaves','sat','castle_ground','crowd','park','dolerite_c','dolerite_n']
FULL={'rooms':(2048,4096),'goods':(2048,2560),'sat':(2048,2048),'castle_ground':(1024,5120)}           # sheets of many small pictures keep their size
Q={'rooms':84,'goods':84,'castle_ground':84,'sat':84}
def one(a):
    n,small=a;src=f'{G}/cars/{n[4:]}.jpg' if n[:4]=='car_' else next(f for f in glob.glob(f'{G}/tex/{n}.*'));im=Image.open(src);kind=n[-2:] if n[-2] == '_' else '';alpha=im.mode in('RGBA','LA')
    im=im.convert('RGBA' if alpha else 'RGB');w,h=im.size;out=f'{G}/pix/'+('m/' if small else '')
    if n in FULL:t=(w//2,h//2) if small else (w,h)
    elif n[:4]=='car_':t=(2048,1024) if kind=='_c' else (1024,512);t=(t[0]//2,t[1]//2) if small else t
    else:
        m=(256 if kind=='_r' else 512) if small else (512 if kind=='_r' else 1024);k=min(1,m/max(w,h));t=(round(w*k),round(h*k))
    if t!=(w,h):
        if alpha:                                                       # shrink with the see-through part taken into account, so no dark rims
            p=im.convert('RGBa').resize(t,Image.LANCZOS).convert('RGBA');s=im.convert('RGB').resize(t,Image.LANCZOS);p2=s.convert('RGBA');p2.paste(p.convert('RGB'),(0,0),p.getchannel('A').point(lambda v:255 if v>8 else 0));p2.putalpha(p.getchannel('A'));im=p2
        else:im=im.resize(t,Image.LANCZOS)
    if kind=='_n':f=out+n+'.jpg';im.save(f,quality=80 if n[0]=='w' and n[1].isdigit() else 82,subsampling=0,optimize=True,progressive=True)
    else:f=out+n+'.webp';im.save(f,quality=Q.get(n,72 if kind=='_r' else 80),method=6,exact=True)
    return n,small,t,os.path.getsize(f)
BIG={'table0','table1','bench','board0','board1','planter','tarp0','tarp1','cabinet','manhole','bag','box','weed','sorrel','fern','shrub'}
def prop(a):
    n,src,small=a;im=Image.open(src);k=n[-1];alpha=im.mode in('RGBA','LA','P') and k=='c';im=im.convert('RGBA' if alpha else 'RGB');m={'c':512,'n':512,'r':256}[k]//(1 if n[2:-2] in BIG else 2)//(2 if small else 1);t=(m,round(m*im.height/im.width));out=f'{G}/pix/'+('m/' if small else '')
    if alpha:p=im.convert('RGBa').resize(t,Image.LANCZOS).convert('RGBA');s=im.convert('RGB').resize(t,Image.LANCZOS).convert('RGBA');s.paste(p.convert('RGB'),(0,0),p.getchannel('A').point(lambda v:255 if v>8 else 0));s.putalpha(p.getchannel('A'));im=s
    else:im=im.resize(t,Image.LANCZOS)
    f=out+n+('.jpg' if k=='n' else '.webp')
    im.save(f,quality=80,subsampling=0,optimize=True) if k=='n' else im.save(f,quality=80 if k=='c' else 72,method=6,exact=True)
    return os.path.getsize(f),alpha,n
if __name__=='__main__':
    if len(sys.argv)>3 and sys.argv[3].startswith('props='):
        import json;J=json.load(open(sys.argv[3][6:]))
        with ProcessPoolExecutor(6) as ex:r=list(ex.map(prop,[(n,f,s) for n,f in J.items() for s in(0,1)]))
        print(len(J),'pictures',round(sum(x[0] for x in r[::2])/1e6,2),'MB, phones',round(sum(x[0] for x in r[1::2])/1e6,2),'MB; with alpha:',sorted({x[2] for x in r if x[1]}));sys.exit()
    os.makedirs(G+'/pix/m',exist_ok=True);L=sys.argv[3:] or USED;t0=time.time()
    with ProcessPoolExecutor(6) as ex:r=list(ex.map(one,[(n,s) for n in L for s in(0,1)]))
    for s in(0,1):print('phones' if s else 'computers',len([1 for x in r if x[1]==s]),'files',round(sum(x[3] for x in r if x[1]==s)/1e6,2),'MB')
    for x in sorted((x for x in r if not x[1]),key=lambda x:-x[3])[:14]:print(x[0],x[2],x[3]//1024,'KB')
    print(round(time.time()-t0,1),'s')
