# mkfont.py <ftlib> <src.otf> <out.woff2> <family> <style>: subset + rename (GUST licence asks for a new name)
import sys;sys.path.insert(0,sys.argv[1])
from fontTools import subset
from fontTools.ttLib import TTFont
src,out,fam,sty=sys.argv[2:6]
o=subset.Options();o.flavor='woff2';o.layout_features=['kern','liga','tnum','lnum','mark','mkmk'];o.name_IDs=['*'];o.notdef_outline=True;o.desubroutinize=False;o.hinting=True
f=TTFont(src);u=set(range(32,127))|{0xa0,0xa3,0xa9,0xb0,0xb7,0xd7,0xe9,0xe8,0xe0,0xe1,0xf3,0xf4,0xfa,0xed,0x2013,0x2014,0x2018,0x2019,0x201c,0x201d,0x2026,0x2022,0x20ac,0x2190,0x2191,0x2192,0x2193,0x2212}
s=subset.Subsetter(o);s.populate(unicodes=u);s.subset(f)
ps=fam.replace(' ','')+'-'+sty
for n in f['name'].names:
    if n.nameID in(1,16):n.string=fam
    elif n.nameID in(4,):n.string=fam+' '+sty
    elif n.nameID==6:n.string=ps
    elif n.nameID==3:n.string=ps+' (derived from TeX Gyre Heros)'
if 'CFF ' in f:
    c=f['CFF '].cff;c.fontNames=[ps];t=c.topDictIndex[0];t.FullName=fam+' '+sty;t.FamilyName=fam
subset.save_font(f,out,o);import os;print(out,os.path.getsize(out),len(f.getGlyphOrder()))
