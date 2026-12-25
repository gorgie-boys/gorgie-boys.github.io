# Packs everything anybody says: snd/voice/*.mp3 and snd/voice/map.json. Every word in there was spoken by a real person: no voice is made or imitated by a computer.
# Also cuts some of the other real recordings (piper, Burns, St Giles’ and so on) for snd/.
#   python -I tools/voices.py KIT pack       level the clips and write one mp3 for each speaker, map.json, and the list of speakers in snd/voice/CREDITS.md
#   python -I tools/voices.py KIT check      a speech recogniser listens to the finished mp3s and is held against the words in js/lines.js
#   python -I tools/voices.py KIT real       the real recordings to snd/ (names after it do only those)
# The words, and when they fit, are in js/lines.js (CLIPS, OPENS). Where each clip was cut, by speaker, recording and second, is in tools/voices.json.
# To add one: cut it from a recording that is free to use (public domain, CC0, CC BY, CC BY-SA), put it in KIT/clips as <speaker>.<number>.wav, 24 kHz, one channel,
#   .06 s of room before and after the words, add the line to CLIPS and to voices.json, and pack.
# KIT is a folder outside the game. KIT/py: pip install --target KIT/py  numpy scipy soundfile lameenc pyloudnorm faster-whisper av
#   KIT/clips: the clips as they were cut.   KIT/dl/whisper-small.en: https://huggingface.co/Systran/faster-whisper-small.en
#   KIT/dl/field, scots, libri: the real recordings, under the names in REAL below; snd/voice/CREDITS.md says where each one is
import sys,os,re,json,subprocess
GAME=os.environ.get('GAME') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIT=os.path.abspath(sys.argv[1]);sys.path[:0]=[KIT+'/py']+([os.environ['PY']] if os.environ.get('PY') else [])
try:sys.stdout.reconfigure(encoding='utf-8')
except Exception:pass
import numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt,lfilter,resample_poly
SR=24000;LOUD=-19.6;TOP=-3.2# everybody equally loud (about -20 LUFS once it is an mp3), peaks well under -2 dB
PIP=.06;GAP=.13;KBPS=41
# ---------------------------------------------------------------- sound work: a low cut, one level for all, the loudest peaks held, short fades. The voice itself is left alone
def bq(kind,f,g=0,q=.707):
    A=10**(g/40);w=2*np.pi*f/SR;c,s=np.cos(w),np.sin(w);al=s/(2*q);r=2*np.sqrt(A)*al
    b,a={'hp':([(1+c)/2,-(1+c),(1+c)/2],[1+al,-2*c,1-al]),'high':([A*((A+1)+(A-1)*c+r),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-r)],[(A+1)-(A-1)*c+r,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-r])}[kind];return np.array(b)/a[0],np.array(a)/a[0]
eq=lambda x,*k,**o:lfilter(*bq(*k,**o),x)
def loud(x):
    """loudness as broadcasters count it, in short blocks so that one word can be measured too"""
    y=eq(eq(x,'high',1500,4),'hp',38,q=.5);n=int(.1*SR);y=np.pad(y,(0,max(0,n-len(y))));p=np.array([np.mean(y[i:i+n]**2) for i in range(0,len(y)-n+1,n//4)])+1e-12;L=-.691+10*np.log10(p);k=L>-60
    if not k.any():return -70.
    k&=L>-.691+10*np.log10(p[k].mean())-10;return float(-.691+10*np.log10(p[k].mean()))
def limit(x,top):
    from numpy.lib.stride_tricks import sliding_window_view as sw
    n=int(.002*SR);g=np.minimum(1,top/np.maximum(sw(np.pad(np.abs(x),(n,n)),2*n+1).max(1),1e-9));r=np.exp(-1/(.06*SR));o=np.empty_like(g);c=1.
    for i,q in enumerate(g):c=min(q,1-(1-c)*r);o[i]=c
    return x*np.convolve(np.pad(o,(n//2,n-n//2-1),'edge'),np.ones(n)/n,'valid')
def finish(x):
    x=sosfilt(butter(2,75,'high',fs=SR,output='sos'),x.astype(np.float64));a,b=int(.045*SR),int(.055*SR);x[:a]*=np.sin(np.linspace(0,np.pi/2,a))**2;x[-b:]*=np.cos(np.linspace(0,np.pi/2,b))**2
    for _ in range(3):x=limit(x*10**((LOUD-loud(x))/20),10**(TOP/20))
    return x
def mp3(x,kbps=KBPS):
    import lameenc;e=lameenc.Encoder();e.set_vbr(3);e.set_vbr_mean_bitrate_kbps(kbps);e.set_in_sample_rate(SR);e.set_out_sample_rate(SR);e.set_channels(1);e.set_quality(2);e.silence();return bytes(e.encode((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())+e.flush())
# ---------------------------------------------------------------- the words, straight from the game
def words():
    js="""import {readFileSync} from 'fs';const m=await import('data:text/javascript;base64,'+Buffer.from(readFileSync(process.argv[1])).toString('base64'));
const c={};let w='';for(const l of m.CLIPS.split('\\n')){const[n,k,...t]=l.split(' ');if(!k)c[w=n]={};else c[w][n]=t.join(' ')}const o={};for(const l of m.OPENS.split('\\n')){const[a]=l.split(' | '),[k,...i]=a.split(' ');o[k]=i}
process.stdout.write(JSON.stringify({clips:c,opens:o,jobs:m.JOBS.map(j=>[j.id,j.k]),tales:m.TALES.map(t=>[t[0],t[2]])}))""";return json.loads(subprocess.run(['node','--input-type=module','-e',js,GAME+'/js/lines.js'],check=True,capture_output=True).stdout)
SA=lambda p:'SA' in p['licence']# share-alike recordings go in files of their own, and the file says so
name=lambda who,p:who.lower()+('-by-sa' if SA(p) else '')+'.mp3'
AFTER={'BF02':'celtic'}# only wanted once this job is done
RADIO={'o_flag':['0_0'],'o_toon':['0_0'],'o_kit':['0_0','1_-1'],'o_leith':['castle'],'o_hill':['easter-road'],'o_hame':['arthurs-seat'],'last':['0_0'],'t_eck':['easter-road'],'t_big':['arthurs-seat']}
def pack():
    import soundfile as sf;G=words();J=json.load(open(GAME+'/tools/voices.json',encoding='utf-8'));D=GAME+'/snd/voice';os.makedirs(D,exist_ok=True);packs={};whole=0;rows=[]
    miss=[f'{w}.{n}' for w in G['clips'] for n in G['clips'][w] if f'{w}.{n}' not in J['clips'] or J['clips'][f'{w}.{n}']['words']!=G['clips'][w][n]]+[i for l in G['opens'].values() for i in l if i.split('.')[1] not in G['clips'].get(i.split('.')[0],{})]
    if miss:sys.exit('not in both lists: '+' '.join(miss))
    for f in os.listdir(D):
        if f.endswith('.mp3'):os.remove(D+'/'+f)
    for who,c in G['clips'].items():
        c=[k for k in c if J['clips'][f'{who}.{k}'].get('file',1)<2]# the others are in the .m4a files of tools/voices_mac.py
        if not c:continue
        n=int(PIP*SR);p=np.arange(90)/SR;x=[np.zeros(n-45),.6*np.sin(2*np.pi*1800*(p-45/SR)+np.pi/2)*np.hanning(90),np.zeros(int(.3*SR))];at=sum(map(len,x));m=[None]*max(map(int,c));t=0
        for k in c:
            y,sr=sf.read(f'{KIT}/clips/{who}.{k}.wav');assert sr==SR and y.ndim==1;y=finish(y);m[int(k)-1]=[round(at/SR-.015,3),round(len(y)/SR+.03,3)];x+=[y,np.zeros(int(GAP*SR))];at+=len(y)+int(GAP*SR);t+=len(y)/SR
        P=J['people'][who];b=mp3(np.concatenate(x));f=name(who,P);open(D+'/'+f,'wb').write(b);packs[who]={'f':f,'m':m};whole+=len(b);rows.append((f,len(c),t,P));print(who,len(c),'clips',round(t,1),'s',round(len(b)/1000),'KB')
    I=json.load(open(GAME+'/data/t/index.json'));A={};who1=lambda k:[i.split('.')[0] for i in G['opens'][k]]
    def add(k,l):
        for w in l:
            if w not in A.setdefault(k,[]):A[k].append(w)
    jobs=dict(G['jobs']);tales=dict(G['tales'])
    for j,k in G['jobs']:# in the order of the story
        for o in G['opens']:
            if o.split('_')[0]==j:add(k,who1(o))
    for o in G['opens']:
        a='_'.join(o.split('_')[:2]);b=o.split('_')[0]
        for k in RADIO.get(o,RADIO.get(a,RADIO.get(b,[]))):add(k,who1(o))
        if b=='s':
            la,lo=tales[o.split('_')[1]];X=(lo+3.2335)*62370;Z=-(la-55.9385)*110574
            for k,d in I.items():
                if abs(X-d['o'][0]-30)<=445 and abs(Z-d['o'][1])<=325:add(k,who1(o))
    more=json.load(open(D+'/map.json')).get('more') if os.path.exists(D+'/map.json') else None;json.dump({'rate':SR,'pip':PIP,'packs':packs,**({'more':more} if more else {}),'at':A,'after':AFTER},open(D+'/map.json','w'),separators=(',',':'));print('together',whole,'bytes; districts',A)
    q=D+'/CREDITS.md';s=open(q,encoding='utf-8').read();a,b='<!-- speakers: written by tools/voices.py -->\n','<!-- end of speakers -->'
    if a in s:
        l=['| In `snd/voice/` | Who speaks | Clips | Recording | Licence |','|---|---|---|---|---|']+[f"| {f} | {P['who']} | {n}, {t:.0f} s | [{P['source']}]({P['url']}) | {P['licence']} |" for f,n,t,P in rows]
        open(q,'w',encoding='utf-8',newline='\n').write(s[:s.index(a)+len(a)]+'\n'.join(l)+'\n'+s[s.index(b):])
def unpack():
    """every clip back out of the finished mp3s, found by the pip as the game does it"""
    import av;D=GAME+'/snd/voice/';M=json.load(open(D+'map.json'));o={}
    for who,p in M['packs'].items():
        c=av.open(D+p['f']);r=av.AudioResampler(format='flt',layout='mono',rate=SR);x=np.concatenate([q.to_ndarray().reshape(-1) for f in c.decode(audio=0) for q in r.resample(f)]);c.close();h=np.abs(x[:int(.3*SR)]);d=int(h.argmax())/SR-M['pip']
        for k,s in enumerate(p['m'],1):
            if s:o[f'{who}.{k}']=x[int((s[0]+d)*SR):int((s[0]+d+s[1])*SR)]
    return o
def check(model='small.en'):
    import difflib;from faster_whisper import WhisperModel;W=WhisperModel(KIT+'/dl/whisper-'+model,device='cpu',compute_type='int8');G=words()['clips'];nz=lambda s:re.sub(r'\s+',' ',re.sub(r'[^a-z0-9 ]','',s.lower().replace('-',' '))).strip();bad=0
    for i,x in unpack().items():
        w=G[i.split('.')[0]][i.split('.')[1]]
        if not w:continue
        y=np.concatenate([np.zeros(4800),resample_poly(x,2,3),np.zeros(8000)]).astype(np.float32);h=' '.join(q.text.strip() for q in W.transcribe(y,language='en',beam_size=5,temperature=0,condition_on_previous_text=False)[0]);r=difflib.SequenceMatcher(None,nz(w),nz(h)).ratio()
        if r<.9:bad+=1;print(i,round(r,2),'|',w,'|',h)
    print('not heard as written:',bad)

# ---------------------------------------------------------------- real recordings, cut and evened out; where they come from is in snd/voice/CREDITS.md, and they wait in KIT/dl
# f: file, a: from (several: laid over each other), n: seconds, loud: LUFS, ch: 2 for stereo, lo: nothing under this pitch, fade: in and out.
# loop: these run round without a join. The end is faded into the beginning over that long, and half a second more follows, so loop from .2 to .2 + n
REAL={
 'piper':dict(f='field/piper.mp3',a=16.55,n=41.35,loop=.12,loud=-20,kbps=56,lo=100),
 'haggis':dict(f='libri/burns_06_addresstoahaggis_burns.mp3',a=33.05,n=33.1,fade=(.01,.3),loud=-18,kbps=48,lo=80),
 'highlands':dict(f='libri/burns_17_myhearthighlands_burns.mp3',a=37.9,n=14.6,fade=(.01,.3),loud=-18,kbps=48,lo=80),
 'och':dict(f='scots/Och.wav',a=.2,n=.4,loud=-18,kbps=64,lo=80),
 'dreich':dict(f='scots/dreich.wav',a=0,n=.84,loud=-18,kbps=64,lo=80),
 'scunner':dict(f='scots/scunner.wav',a=0,n=.74,loud=-18,kbps=64,lo=80),
 'lum':dict(f='scots/lang_may_yer_lum_reek.wav',a=0,n=2.2,loud=-18,kbps=64,lo=80),
 'roar':dict(f='field/selhurst.mp3',a=219.3,n=14,fade=(.3,2.5),loud=-18,kbps=64,ch=2,lo=70),
 'kirk':dict(f='field/giles.mp3',a=97,n=18,loop=1.6,loud=-23,kbps=64,ch=2,lo=90)}
def cutout(f,a,n,ch,sr):
    import av;c=av.open(f);r=av.AudioResampler(format='flt',layout='stereo' if ch==2 else 'mono',rate=sr);o=[];t=0
    for fr in c.decode(audio=0):
        for q in r.resample(fr):
            y=q.to_ndarray().reshape(-1,ch);b=t;t+=len(y)
            if t>a*sr and b<(a+n)*sr:o.append(y[max(0,int(a*sr)-b):max(0,int((a+n)*sr)-b)].copy())
        if t>(a+n)*sr:break
    c.close();return np.concatenate(o).astype(np.float64)
def real(only=None):
    import lameenc,pyloudnorm;from numpy.lib.stride_tricks import sliding_window_view as sw;sr=32000
    for name,q in REAL.items():
        if only and name not in only:continue
        ch=q.get('ch',1);F=q.get('loop',0);A=q['a'] if isinstance(q['a'],tuple) else (q['a'],);P=[cutout(KIT+'/dl/'+q['f'],a,q['n']+F,ch,sr) for a in A];x=sum(p[:min(map(len,P))] for p in P);x=sosfiltfilt(butter(3,q['lo'],'high',fs=sr,output='sos'),x,axis=0)
        if F:m=int(F*sr);w=np.sin(np.linspace(0,np.pi/2,m))[:,None];x=np.concatenate([x[:m]*w+x[-m:]*w[::-1],x[m:-m]]);x=np.concatenate([x,x[:sr//2]])
        else:a,b=[int(k*sr) for k in q.get('fade',(.01,.08))];x[:a]*=np.linspace(0,1,a)[:,None];x[-b:]*=np.linspace(1,0,b)[:,None]**1.5
        y=np.concatenate([x,np.zeros((max(0,sr//2-len(x)),ch))]);x*=10**((q['loud']-pyloudnorm.Meter(sr,block_size=.4 if len(x)>sr else .2).integrated_loudness(y))/20);t=10**(-1.8/20);k=np.abs(x).max(1)
        if k.max()>t:d=int(.004*sr);g=np.minimum(1,t*.97/np.maximum(sw(np.pad(k,(d,d)),2*d+1).max(1),1e-9));x*=np.convolve(np.pad(g,(d,d),'edge'),np.ones(2*d+1)/(2*d+1),'valid')[:,None]
        e=lameenc.Encoder();e.set_bit_rate(q['kbps']);e.set_in_sample_rate(sr);e.set_out_sample_rate(sr);e.set_channels(ch);e.set_quality(2);e.silence();b=bytes(e.encode((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())+e.flush());open(GAME+'/snd/'+name+'.mp3','wb').write(b);print(name,round(len(x)/sr,2),'s',round(len(b)/1000),'KB, peak',round(20*np.log10(np.abs(x).max()),1),'dB','loop .2 to '+str(round(.2+q['n'],2)) if F else '')

if __name__=='__main__':
    c=sys.argv[2];a=sys.argv[3:];{'pack':pack,'check':lambda:check(*a),'real':lambda:real(a)}[c]()
