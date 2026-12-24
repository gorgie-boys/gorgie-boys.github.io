# Packs the shop interiors, window displays and posters made by shopbake.js into the two sheets the game loads.
#   python -I tools/shops.py <pylib> <folder of baked pictures> <four flats, 360 degree picture> <game folder>
# tex/rooms.jpg  2 x 8 cells of 1024x512: fifteen kinds of shop, then four flats at half size in the last cell
# tex/goods.webp 2 x 8 cells of 1024x320 with see-through backs: the fifteen displays, then sixteen posters in the last cell
import sys;sys.path.insert(0,sys.argv[1])
import os
from PIL import Image
bake,flats,game=sys.argv[2:5]
N=15;rooms=Image.new('RGB',(2048,4096),(40,38,34));goods=Image.new('RGBA',(2048,2560),(0,0,0,0))
for t in range(N):
    x,y=(t%2)*1024,t//2
    rooms.paste(Image.open(f'{bake}/r{t}.png').convert('RGB'),(x,y*512));f=f'{bake}/w{t}.png'
    if os.path.exists(f):goods.paste(Image.open(f).convert('RGBA'),(x,y*320))
F=Image.open(flats).convert('RGB');W=F.width
def crop(row,c):
    o=Image.new('RGB',(1024,512))
    for k in(-W,0,W):o.paste(F.crop((0,row*512,W,row*512+512)),(k-(c-512),0))
    return o.resize((512,256),Image.LANCZOS)
for i,(r,c) in enumerate([(3,300),(4,1560),(4,300),(7,520)]):rooms.paste(crop(r,c),(1024+(i%2)*512,3584+(i//2)*256))
P=Image.open(f'{bake}/posters.png').convert('RGBA').resize((1024,320),Image.LANCZOS);goods.paste(P,(1024,7*320))
rooms.save(f'{game}/tex/rooms.jpg',quality=80,optimize=True);goods.save(f'{game}/tex/goods.webp',quality=82,alpha_quality=90,exact=True,method=6)
print(os.path.getsize(f'{game}/tex/rooms.jpg')//1024,'KB',os.path.getsize(f'{game}/tex/goods.webp')//1024,'KB')
