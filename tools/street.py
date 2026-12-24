# Cuts the street, the crowd, the cars, the bells, the horn, the siren, the parks, the pub and the train for snd/ out of real recordings.
# What they must never have in them: whistles, toots, beeps, alarms, squeals, thin steady notes, or words that can be made out.
#
#   python -I tools/street.py KIT            all of them (names after it do only those)
#
# KIT is the same folder outside the game as in tools/voices.py. KIT/py: numpy scipy av lameenc. KIT/dl/street and KIT/dl/field: the recordings, under the names below.
# snd/voice/CREDITS.md says where each one is. aporee_…: the mp3 of that item on archive.org. freesound_…: the "hq" preview mp3 on that sound's own page. (DL=folder if they lie somewhere else)
# What goes round has a bit of itself in front and behind, so there is no join to hear wherever a decoder puts the first sample; the loop points are in js/sound.js and js/ambient.js.
import sys,os
GAME=os.environ.get('GAME') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIT=os.path.abspath(sys.argv[1]);sys.path[:0]=[KIT+'/py'];want=sys.argv[2:]
import numpy as np,av,lameenc
from math import gcd
from scipy.signal import resample_poly,butter,sosfiltfilt
from scipy.ndimage import median_filter,uniform_filter1d
SR=32000;DL=os.environ.get('DL') or KIT+'/dl/street';FIELD=KIT+'/dl/field';_c={}
dB=lambda x:10*np.log10(np.mean(x**2)+1e-14);amp=lambda d:10**(d/20);lev=lambda x,d:x*amp(d-dB(x));pk=lambda x,p=.8:(x*(p/np.abs(x).max())).astype(np.float32)
def load(f):
    c=av.open(f);p=[]
    for x in c.decode(audio=0):
        a=x.to_ndarray();a=a if x.format.is_planar else a.reshape(-1,x.layout.nb_channels).T;p.append(a.astype(np.float32)/(32768. if a.dtype==np.int16 else 2147483648. if a.dtype==np.int32 else 1.))
    return np.concatenate(p,1),c.streams.audio[0].codec_context.sample_rate
def to(x,a,b):
    if a==b:return x
    g=gcd(a,b);return resample_poly(x,b//g,a//g,axis=-1).astype(np.float32)
def take(f,a,b,mono=False):
    """from second a to second b, in stereo"""
    f=f if os.path.isabs(f) else DL+'/'+f
    if f not in _c:_c[f]=load(f)
    x,r=_c[f];p=int(.25*r);i,j=max(0,int(a*r)-p),min(x.shape[1],int(b*r)+p);y=to(x[:,i:j],r,SR);k=int(round((a*r-i)/r*SR));y=y[:,k:k+int(round((b-a)*SR))]
    if y.shape[0]==1:y=np.repeat(y,2,0)
    return y.mean(0,keepdims=True) if mono else y
def filt(x,kind,f,n=2):return sosfiltfilt(butter(n,f,kind,fs=SR,output='sos'),x,axis=-1).astype(np.float32)
hp=lambda x,f=70:filt(x,'highpass',f,2)
def shelf(x,f,g):return x+(amp(g)-1)*filt(x,'highpass',f,1)# a gentle step of g dB above f
def join(ps,t,ring=False):
    """one into the next over t seconds at equal power; ring: the end runs into the beginning again"""
    n=int(t*SR);u=(np.arange(n)+.5)/n*np.pi/2;fi,fo=np.sin(u).astype(np.float32),np.cos(u).astype(np.float32);y=ps[0].copy()
    for p in ps[1:]:y=np.concatenate([y[:,:-n],y[:,-n:]*fo+p[:,:n]*fi,p[:,n:]],1)
    return np.concatenate([y[:,-n:]*fo+y[:,:n]*fi,y[:,n:-n]],1) if ring else y
def fade(x,a,b):
    x=x.copy();n,m=int(a*SR),int(b*SR)
    if n:x[:,:n]*=np.sin((np.arange(n)+.5)/n*np.pi/2)**2
    if m:x[:,-m:]*=np.cos((np.arange(m)+.5)/m*np.pi/2)**2
    return x
def lay(base,x,at,g,ring=True):
    """x over base from second at, g dB up or down; on a ring it may run over the end"""
    b=base.copy();n=b.shape[1];k=np.arange(x.shape[1])+int(at*SR);k=k%n if ring else k;ok=k<n;b[:,k[ok]]+=x[:,ok]*amp(g);return b
def even(x,win=6,lo=-3,hi=3):
    """slow evening out of the loudness of a ring"""
    n=x.shape[1];h=int(.25*SR);m=n//h;e=np.array([np.mean(x[:,i*h:(i+1)*h]**2) for i in range(m)]);k=max(1,int(win/.25));w=np.hanning(k+2)[1:-1];w/=w.sum();e=np.convolve(np.tile(e,3),w,'same')[m:2*m]
    g=np.clip(10*np.log10(np.median(e)/e),lo,hi);t=(np.arange(m)+.5)*h;return (x*amp(np.interp(np.arange(n),np.concatenate([[t[-1]-n],t,[t[0]+n]]),np.concatenate([[g[-1]],g,[g[0]]])))).astype(np.float32)
def flat(x,wide=120,lim=.5):
    """a ring without its steady notes (an engine's, a tyre's): what stands out of its own neighbourhood in the spectrum is brought down to it"""
    X=np.fft.rfft(x,axis=-1);f=np.fft.rfftfreq(x.shape[1],1/SR);P=uniform_filter1d((np.abs(X)**2).mean(0),max(1,int(1.2/f[1])));m=median_filter(P,int(wide/f[1])|1);g=np.minimum(1,np.sqrt(lim*m/np.maximum(P,1e-20)));g[f>6000]=1;return np.fft.irfft(X*g,x.shape[1],axis=-1).astype(np.float32)
def calm(x,over=2.5,wide=190,long=.14,lo=90,n=2048):
    """the same for notes that come and go in the rumble of a ring (gears, engines, brakes): thin and steady ones end up no more than over dB above what is round them"""
    h=n//4;L=x.shape[1];y=np.concatenate([x[:,-2*n:],x,x[:,:2*n+(-L)%h]],1);w=np.sqrt(np.hanning(n+1)[:n]).astype(np.float32);k=(y.shape[1]-n)//h+1;F=[np.fft.rfft(np.lib.stride_tricks.sliding_window_view(c,n)[::h][:k]*w,axis=1) for c in y]
    P=uniform_filter1d(sum(np.abs(f)**2 for f in F),max(1,int(long*SR/h)),axis=0);b=SR/n;m=median_filter(P,(1,int(2*wide/b)|1));g=np.minimum(1,np.sqrt(10**(over/10)*m/np.maximum(P,1e-20)));g[:,:int(lo/b)]=1;o=np.zeros_like(y);s=np.zeros(y.shape[1],np.float32)
    for i in range(k):
        s[i*h:i*h+n]+=w*w
        for c in range(len(F)):o[c,i*h:i*h+n]+=np.fft.irfft(F[c][i]*g[i],n)*w
    return (o/np.maximum(s,1e-6))[:,2*n:2*n+L].astype(np.float32)
nul=lambda s,c:np.zeros((c,int(s*SR)),np.float32)
def round_(x,a=.3,b=.4):i,j=int(a*SR),int(b*SR);return np.concatenate([x[:,-i:],x,x[:,:j]],1)
def out(n,x,k):
    x=x*(.8/np.abs(x).max());e=lameenc.Encoder();e.set_bit_rate(k);e.set_in_sample_rate(SR);e.set_channels(x.shape[0]);e.set_quality(2);e.silence();b=bytes(e.encode((np.clip(x,-1,1)*32767).astype(np.int16).T.reshape(-1).tobytes())+e.flush())
    os.makedirs(GAME+'/snd',exist_ok=True);open(GAME+'/snd/'+n+'.mp3','wb').write(b);print(f'{n}.mp3 {round(len(b)/1000)} KB, {x.shape[1]/SR:.2f} s')
shot=lambda x:np.concatenate([x,nul(.05,1)],1)

# the street: an even wash from London Road, cars going by in Fountainbridge, folk talking far off in the centre, steps and voices on a pavement. Round from .3 to 58.5 s.
# The seconds were found by trying two hundred arrangements against a sound tagger: it hears a horn, a whistle, an alarm or a beep in this one as seldom as in plain noise
def street():
    LR,FB='aporee_63315_72838/11032420240311192234.mp3','freesound_59570/59570_571436-hq.mp3';DT,ST='freesound_669157/669157_3727883-hq.mp3','aporee_34575_39740/00820170108TheStile.mp3'
    over=lambda x,f,a,b,at,g,lo,i,o:lay(x,fade(hp(take(f,a,b),lo),i,o),at,g);x=shelf(even(join([lev(hp(take(LR,a,b),55),-27) for a,b in((3.4,17.7),(124.8,143.5),(42.9,66.1),(198.0,216.0))],4,True)),3500,-5)
    x=calm(over(over(x,FB,90.8,123.2,4.1,6,60,3,3),FB,57.7,72.8,39.6,6,60,3,3))
    # (between the two pieces from the centre somebody sings out a note)
    x=over(over(x,DT,36.5,45.7,22.3,-3,170,2,.25),DT,46.5,59.4,32.3,-3,170,.25,2);x=over(over(x,ST,34.1,49.4,45.3,13,160,2,2),ST,106.0,133.0,51.4,12,170,3,3);out('street',round_(pk(shelf(x,4500,-8))),128)
# parks and the hill: open air on Corstorphine Hill and in the Meadows, between the birds. Round from .3 to 18.5 s
def meadows():
    M,H='aporee_63135_72642/soundsofthemeadows.mp3','aporee_60479_75487/CorstorphineHilledinburghedited.mp3';h=lambda a,b:lev(shelf(hp(take(H,a,b)),3000,-7),-24)
    out('meadows',round_(pk(join([h(87.9,95.8),lev(shelf(hp(take(M,141.7,149.4)),3500,-4),-25),h(101.7,105.7),h(107.4,112.0),h(114.6,118.6)],2,True))),80)
# a football crowd: a goal going in (0 to 6.1 s), then men talking, two stretches over each other so that nobody can be made out. Round from 6.6 to 15.2 s
def crowd():
    V=FIELD+'/selhurst.mp3';r=lambda a,b:join([lev(hp(take(V,a,b),110),-24)],1.0,True);c=pk(fade(hp(take(V,92.62,98.75),90),.06,3.2));d=lev(even(r(286.4,296.0)+np.roll(r(264.5,274.1),3*SR,1)*amp(-3),1.5),-22)
    out('crowd',np.concatenate([c,nul(6.3-c.shape[1]/SR,2),round_(d,.3,.3)*amp(-3)],1),80)
# tyres going by: on tar round from .2 to 3.3 s, on setts from 3.8 to 6.5 s
def tyres():
    r=lambda f,a,b:pk(even(join([hp(take(f,a,b,True),110)],.8,True),.6,-9,9));t=pk(flat(r('freesound_59570/59570_571436-hq.mp3',100.7,104.6)));s=r('freesound_233689/233689_4221837-hq.mp3',12.4,15.9)
    out('tyres',np.concatenate([round_(t,.2,.2),round_(s*amp(dB(t)-dB(s)-2.5),.3,.3)],1),64)
# a pub from outside its door: three stretches of its talk over each other, so that no words can be made out, and none with a glass ringing in it. Round from .3 to 18.3 s
def pub():out('pub',round_(pk(even(join([sum(lev(filt(take(FIELD+'/lamb.mp3',a,a+19.6),'highpass',90,3),-27) for a in(9.0,66.5,122.0))],1.6,True),3))),64)
# a train going by a street or two off: it comes for five seconds and goes for five. (The ones heard from the Scott Monument squeal, and without the squeal they are thunder)
def train():out('train',pk(fade(hp(take('freesound_475501/475501_7009965-hq.mp3',94,110,True),110),5,5)),48)
def gong():out('gong',shot(pk(fade(hp(take('freesound_448366/448366_456-hq.mp3',6.655,7.62,True),250),0,.3))),64)
def bell():x=fade(hp(take('freesound_156064/156064_2365601-hq.mp3',.045,.50,True),600),0,.2);out('bell',shot(pk(lay(lay(nul(.78,1),x,0,0,False),x,.24,-1,False))),64)
def coin():out('coin',shot(pk(fade(hp(take('freesound_235273/235273_1662097-hq.mp3',0,.9,True),200),.004,.15))),64)
def mob():out('mob',shot(pk(fade(filt(hp(take('freesound_384401/384401_3252134-hq.mp3',57.8,60.5,True),220),'lowpass',2300,2),.05,1.1))),64)
def siren():out('siren',shot(pk(fade(filt(hp(take('freesound_329774/329774_4930623-hq.mp3',8.4,13.6,True),200),'lowpass',2200,2),1.2,2.4))),64)
def horn():x=take('freesound_436589/436589_1535323-hq.mp3',0,1.2,True);i=int(np.argmax(np.abs(x[0])>.05*np.abs(x).max()));out('horn',shot(pk(fade(filt(hp(x[:,max(0,i-160):i+int(.40*SR)],200),'lowpass',2600,2),.012,.14))),64)
for f in(street,meadows,crowd,tyres,pub,train,gong,bell,coin,mob,siren,horn):
    if not want or f.__name__ in want:f()
