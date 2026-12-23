# data/green.png: red = lawn, green = open yard, 1 m grid. Run after build_map.py.
import json
from PIL import Image,ImageDraw
M=json.load(open('data/map.json'));x0,x1,z0,z1=M['b'];w,h=Image.open('data/grid.png').size;S=2;ch=[]
for ks in(('grass','pitch'),('yard',)):
    i=Image.new('L',(w*S,h*S));d=ImageDraw.Draw(i)
    for k in ks:
        g=M['G'][k]
        if not g:continue
        v=g['v'];t=g['i']
        for a in range(0,len(t),3):d.polygon([((v[q*2]-x0)*S,(v[q*2+1]-z0)*S) for q in t[a:a+3]],fill=255)
    ch.append(i.resize((w,h),Image.BOX))
Image.merge('RGB',(*ch,Image.new('L',(w,h)))).save('data/green.png');print(w,h,[sum(c.histogram()[200:])/(w*h) for c in ch])
