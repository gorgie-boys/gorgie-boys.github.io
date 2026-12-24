# Makes everything anybody says: snd/voice/*.mp3 and snd/voice/map.json, from the words in js/lines.js. Also cuts the real recordings (piper, pub, train and so on) for snd/.
#
#   python -I tools/voices.py KIT build      speak every line again exactly as chosen (tools/voices.json holds the choices)
#   python -I tools/voices.py KIT choose     audition: eight goes at each new or changed sentence, the best one is kept (AGAIN='id id' GOES=24 HEAR=6 does those over with more goes and more listening)
#   python -I tools/voices.py KIT check      a speech recogniser listens to every finished line
#   python -I tools/voices.py KIT pack       the finished lines to mp3 and map.json
#   python -I tools/voices.py KIT real       the real recordings to snd/ (names after it do only those)
# After changing a line in js/lines.js: choose, build, check, pack.
#
# KIT is a folder outside the game. KIT/py: pip install --target KIT/py  numpy scipy onnx ml_dtypes onnxruntime piper-tts praat-parselmouth lameenc faster-whisper av pyloudnorm
#   KIT/dl/vits: vits-vctk.onnx and tokens.txt from https://huggingface.co/csukuangfj/vits-vctk (the authors' own weights, MIT: https://huggingface.co/kakao-enterprise/vits-vctk),
#     train.txt from https://raw.githubusercontent.com/jaywalnut310/vits/main/filelists/vctk_audio_sid_text_train_filelist.txt
#   KIT/dl/piper: en_GB-alba-medium.onnx and .onnx.json from https://huggingface.co/rhasspy/piper-voices (en/en_GB/alba/medium)
#   KIT/dl/whisper-base.en, whisper-small.en: https://huggingface.co/Systran/faster-whisper-base.en and -small.en
#   KIT/src/mos.py and accent.py, if there, judge how natural and how Scottish a take is; without them only the words and the pace are judged
#   KIT/dl/field, scots, libri: the real recordings, under the names in REAL below; snd/voice/CREDITS.md says where each one is
import sys,os,re,json,hashlib,subprocess,base64
GAME=os.environ.get('GAME') or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIT=os.path.abspath(sys.argv[1]);sys.path[:0]=[KIT+'/py',KIT+'/src']
import numpy as np
from scipy.signal import lfilter,butter,sosfilt,sosfiltfilt,resample_poly
sys.stdout.reconfigure(encoding='utf-8');SR=22050;OUT=KIT+'/out';PICK=os.environ.get('PICK') or GAME+'/tools/voices.json'

# ---------------------------------------------------------------- who speaks, and how
# mix: speakers of the VCTK corpus (all Scottish), one alone or some of each. lean: a push further from the English speakers towards the Scottish ones. high: semitones up or down, done inside the model.
# size: under 1 is a bigger throat. pace: over 1 is slower. gap: seconds between sentences. shake: an old voice's tremble. low: extra warmth, dB. glot: t's dropped between vowels
VOICE={
 'tam': dict(mix={'p275':.7,'p252':.3},lean=.5,high=-1,size=.975,pace=1.10,gap=.44,shake=.007,low=1.5),
 'shug':dict(mix={'p260':.7,'p284':.3},lean=.6,high=-.5,size=.965,pace=1.0,gap=.32,glot=1,low=1),
 'isla':dict(mix={'p262':.65,'p264':.35},lean=.5,high=1.5,size=1.01,pace=.97,gap=.30,glot=1),
 'deek':dict(mix={'p272':.75,'p285':.25},lean=.6,high=1,pace=.97,gap=.30,glot=1),
 'kit': dict(mix={'p252':.8,'p246':.2},lean=.6,high=-1.5,size=.985,pace=1.04,gap=.36),
 'eck': dict(mix={'p281':.6,'p271':.4},lean=.6,high=-1,size=.98,pace=1.0,gap=.32,glot=1,low=1),
 'big': dict(mix={'p247':.5,'p237':.5},lean=.6,high=-2,size=.97,pace=1.0,gap=.36,low=1),
 'jean':dict(mix={'p249':.8,'p265':.2},lean=.4,pace=1.0,gap=.32),
 'gran':dict(mix={'p234':.6,'p249':.4},lean=.4,high=-1,size=.97,pace=1.2,gap=.5,shake=.02),
 'tour':dict(eng='alba',pace=1.0,gap=.42,fx='pa'),
 'cab': dict(mix={'p284':1},lean=.6,high=.5,size=.98,pace=1.0,gap=.36,glot=1),
 # the street: blends, so nobody out there is one of the people above
 'm1':dict(mix={'p252':.5,'p272':.5},lean=.5,high=.5,glot=1),
 'm2':dict(mix={'p271':.6,'p284':.4},lean=.5,size=.98,glot=1),
 'm3':dict(mix={'p285':.6,'p246':.4},lean=.6,high=2,size=1.02,glot=1),
 'm4':dict(mix={'p260':.5,'p275':.5},lean=.5,high=-2,size=.965),
 'm5':dict(mix={'p241':.6,'p281':.4},lean=.6,high=-1,size=.98,glot=1),
 'w1':dict(mix={'p255':.6,'p247':.4},lean=.5,high=-2,size=.985,glot=1),
 'w2':dict(mix={'p247':.6,'p263':.4},lean=.5,high=-2.5,size=.97,glot=1),
 'w3':dict(mix={'p255':.5,'p241':.5},lean=.5,size=1.02,glot=1),
 'l1':dict(mix={'p271':1},lean=.5,high=-1.5,size=.98),
 'l2':dict(mix={'p284':.6,'p241':.4},lean=.5,size=.97),
 's1':dict(mix={'p246':.7,'p275':.3},lean=.5),
 's2':dict(mix={'p272':.4,'p260':.6},lean=.5,high=1.5,size=1.02),
 'f1':dict(mix={'p264':.6,'p265':.4},lean=.5,high=.5,glot=1),
 'f2':dict(mix={'p234':.5,'p265':.5},lean=.4),
 'f3':dict(mix={'p249':.6,'p262':.4},lean=.4,high=-1,size=.985),
 'f4':dict(mix={'p264':.6,'p234':.4},lean=.4,high=2,size=1.03,glot=1)}
# who takes each kind of street line: two of them for every line, by turns. Folk in the street can be men or women, everybody else out there is a man
STREET={'hibs':['m3','m5','m2'],'celtic':['w1','w2','w3'],'hearts':['m1','m4','m2'],'flee':['w3','m3','m5'],'police':['l1','l2'],'steward':['s1','s2'],'catch':['m2','m5','m3'],'wave':['m2','m1','m4']}
FOLK={'folk':2,'bike':1,'shove':1,'down':1,'spit':1};MEN=['m4','m2','m1','s1','m5'];WOMEN=['f3','f1','f2','f4']
# lines the list gives to somebody else than the game does
WHO={'hame_mid_0':'jean','randolph_mid_1':'s1'}
PHONE={'o_flag','o_kit','o_toon','o_leith','o_hill','o_hame'}
SAME={'o_mine':'t_hibs_4'};ALSO=re.compile(r'^(tour_stop_\w+)$')# the game asks for the castle stops with _0 on the end

# ---------------------------------------------------------------- how the words are said
# The model was taught with American-style symbols (r's kept, "goat" = oʊ) and each Scottish speaker turns them into their own accent, so only words a dictionary gets wrong are here.
LEX=dict(x.rsplit('=',1) for x in '''
a=ɐ an=ɐn the=ðə in=ɪn on=ɔn by=baɪ my=maɪ so=soʊ up=ˈʌp his=hɪz has=hɐz have=hæv her=hɜː if=ɪf no=nˈoʊ aye=ˈaɪ been=bɪn as=æz go=ɡˈoʊ can=kæn could=kʊd would=wʊd there=ðɛɹ
ma=mæ yer=jɚ ye=jiː ya=jæ tae=teɪ fae=feɪ dae=dˈeɪ nae=nˈeɪ naebody=nˈeɪbʌdi naebody’s=nˈeɪbʌdiz wi’=wɪ o’=ə a’=ˈɔː aw=ˈɔː wa’=wˈɔː
ye’ll=jiːl ye’re=jɪɹ ye’ve=jiːv you’re=jʊɹ you’ve=juːv they’re=ðeɚ they’ve=ðeɪv they’ll=ðeɪl i’ll=aɪl i’ve=aɪv i’m=aɪm we’ll=wiːl we’re=wɪɹ
cannae=kˈæneɪ dinnae=dˈɪneɪ willnae=wˈɪlneɪ wasnae=wˈʌzneɪ didnae=dˈɪdneɪ intae=ˈɪnteɪ gonnae=ɡˈʌneɪ
hoose=hˈuːs doon=dˈuːn toon=tˈuːn toonie=tˈuːni roon=ɹˈuːn noo=nˈuː oot=ˈuːt aboot=ɐbˈuːt ootside=ˈuːtsaɪd oor=ˈʊɹ ower=ˈaʊɚ fower=fˈaʊɚ
auld=ˈɔːld aulder=ˈɔːldɚ cauld=kˈɔːld haud=hˈɔːd braw=bɹˈɔː maw=mˈɔː haw=hˈɔ pure=pjˈuːɹ
wan=wˈæn wan’s=wˈænz wance=wˈæns yin=jˈɪn twa=twˈɔː sax=sˈæks hunner=hˈʌnɚ hunners=hˈʌnɚz
aff=ˈæf afore=ɐfˈɔːɹ ahint=ɐhˈɪnt airms=ˈɛɹmz hame=hˈeɪm heid=hˈiːd mair=mˈɛɹ maistly=mˈeɪstli maister’s=mˈeɪstɚz mither’s=mˈɪðɚz jaiket=dʒˈeɪkɪt bairn=bˈɛɹn wee=wˈiː
thae=ðˈeɪ thon’s=ðˈɑːnz theirsels=ðɛɹsˈɛlz yersel=jɚsˈɛl da=dˈæ granda’s=ɡɹˈændæz ken=kˈɛn kent=kˈɛnt kens=kˈɛnz telt=tˈɛlt dug=dˈʌɡ whit=wˈɪt whit’s=wˈɪts whaur=wˈɔːɹ
nicht=nˈɪxt loch=lˈɑːx haar=hˈɑːɹ polis=pˈoʊlɪs onywey=ˈɑːniweɪ awright=ɔːɹˈaɪt hingin’=hˈɪŋɪn fumin’=fjˈuːmɪn greetin’=ɡɹˈiːtɪn draps=dɹˈæps c’mon=kəmˈɑːn
gorgie=ɡˈɔːɹɡiː gorgie’s=ɡˈɔːɹɡiz tynecastle=tˈaɪnkæsəl edinburgh=ˈɛdɪnbʌɹə celtic=sˈɛltɪk midlothian=mɪdlˈoʊðiən haymarket=hˈeɪmˌɑːɹkɪt leith=lˈiːθ leith’ll=lˈiːθəl dalry=dælɹˈaɪ holyrood=hˈɑːliɹuːd cowgate=kˈuːɡeɪt canongate=kˈænəŋɡeɪt lothian=lˈoʊðiən
hibs=hˈɪbz hibees=hˈɪbiːz hibby’s=hˈɪbiz jambo=dʒˈæmboʊ parkhead=pˌɑːɹkhˈɛd hogmanay=hˌɑːɡmənˈeɪ derby=dˈɑːɹbi st=sənt giles’=dʒˈaɪlz mons=mˈɑːnz meg=mˈɛɡ raith=ɹˈeɪθ botanics=bətˈænɪks destiny=dˈɛstɪni isla=ˈaɪlə isla’s=ˈaɪləz
cabinetmaker=kˈæbɪnɪtmˌeɪkɚ frenchmen=fɹˈɛntʃmən toerag=tˈoʊ+ɹˌæɡ scheduled=ʃˈɛdʒuːld whatever=wʌtˈɛvɚ groundsman’s=ɡɹˈaʊndzmənz coffins=kˈɑːfɪnz off=ˈɔf motto=mˈɑːɾoʊ persevere=pˌɜːsɪvˈɪɹ theatre=θˈiəɾɚ wristband=ɹˈɪstbænd cheerio=tʃˌɪɹɪˈoʊ coupon=kˈuːpɑːn cousin’s=kˈʌzənz lawyer=lˈɔɪɚ tourists=tˈʊɹɪsts maroon=mɚɹˈuːn
'''.split());LEX={k:v.replace('+',' ') for k,v in LEX.items()}
END={'on':'ˈɔn','in':'ˈɪn','for':'fˈɔːɹ','fae':'fˈeɪ','tae':'tˈeɪ','there':'ðˈɛɹ','it':'ɪt','him':'hˈɪm','so':'sˈoʊ','one':'wˈʌn','but':'bˈʌt'}# the same small words when they end a sentence
# the few lines that are better said a little differently from how they are written; {…} is sounds
SAY={
 'shutter_say_1':'In May there was a heart on every shutter, fae here tae Haymarket.','shutter_end_0':'We were top, two hunner and fifty days. A heart for every five.',
 'thief_end_2':'Ask Tam. He kens about auld things. He {ˈɪz} wan.','derby_say_0':'You’re the one wi’ the {kˈæn}.','tour_stop_port':'Three sets o’ doors and a spiked gate, this {hˈæd}. Noo ye get {ˈɪn} wi’ yer phone.',
 'gun_say_1':'When she goes aff, ye’ve twelve seconds when naebody’s looking.','randolph_say_2':'He took thirty men up the back in the dark. The lad {ðæt} kent the road, used it tae see his lassie.',
 'hame_say_0':'Everybody’s here. Shug, Isla, Tam, Deek. Even Jean. Even {hˈɪm} wi’ the drum.','t_police_0':'Oi! Put the {kˈæn} down!','t_tour_0':'On your left, the castle. On your right, somebody with a spray {kˌæn}.',
 'o_kit':'Psst. You wi’ the {kˈæn}. A word, at Tynecastle.','t_cab_0':'Whaur {tˈeɪ}, pal?','s_honours_2':'Same Scott {ðæt} wrote The Heart of Midlothian.','s_fringe_0':'1947. Eight theatre companies turned up {ðæt} naebody had asked.',
 't_catch_5':'{jʊɹ} a gem!','t_hibs_0':'Hibees! Come {ˈɔn} then!','t_hibs_3':'Get {ðæt} jambo!','celtic_say_0':'Two hundred and fifty days top. That’s {sˈʌm} going, by the way.','thief_say_1':'Ma gran sewed that. She’s ninety-{wˈʌn} and she’s fumin’.','s_ball_0':'A ball draps here at {wˈʌn}, so the ships can set their clocks.',
 'o_stone':'No on that. That’s for the lads {ðæt} never came hame.','s_farm_0':'Folk roon here cleared this yard theirsels, and made a farm.','s_boundary_1':'At closing time, the whole bar shuffled six feet.'}
_1='nought one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split();_10='x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
two=lambda n:_1[n] if n<20 else _10[n//10]+(' '+_1[n%10] if n%10 else '')
year=lambda m:two(int(m[0][:2]))+' '+two(int(m[0][2:]))
_ph=None;_c={}
def word(w):
    global _ph
    k=w.lower()
    if k in LEX:return LEX[k]
    if k not in _c:
        if _ph is None:
            from piper_tts.phonemize_espeak import EspeakPhonemizer;_ph=EspeakPhonemizer()
        _c[k]=''.join(''.join(p) for p in _ph.phonemize('en-us',k.replace('’',"'"))).strip().replace('ʲ','')
    return _c[k]
def phon(text,glot=0):
    """one sentence to symbols; {…} is symbols already"""
    t=re.sub(r'\b[12]\d{3}\b',year,text).replace('–',' ').replace('—',', ');o=[];l=[]
    for tok in re.findall(r"\{[^}]*\}|[A-Za-z’]+|[.,!?;:]",t):
        if tok[0]=='{':o.append(tok[1:-1]);l.append('')
        elif tok in '.,!?;:':
            if o:
                if l[-1] in END:o[-1]=END[l[-1]]
                o[-1]+=tok;l[-1]=''
        else:o.append(word(tok));l.append(tok.lower())
    if l and l[-1] in END:o[-1]=END[l[-1]]
    for i in range(len(o)-1):
        if o[i]=='ðə' and o[i+1].lstrip('ˈˌ')[:1] in 'aæɐɑɒeəɚɛɜɪiɔoʊuʌᵻ':o[i]='ðɪ'
    s=re.sub(r'\bʌv ðə\b','ʌvðə',' '.join(o)).replace('ɪn ðə ','ɪnðə ').replace('ɔn ðə ','ɔnðə ')
    return re.sub('ɾ(?=[ɚᵻɪi])','ʔ',s) if glot else s
split=lambda t:[x.strip() for x in re.findall(r"[^.!?]+[.!?]+",t+('' if t[-1] in '.!?' else '.')) if x.strip()]

# ---------------------------------------------------------------- the model, opened up so that voice, chance and the length of each sound are set from here
def openup(src,dst,emb=None):
    import onnx;from onnx import helper as H,TensorProto as T,numpy_helper as nh
    m=onnx.load(src);g=m.graph;have=set();at=lambda n:list(g.node).index(n)
    def const(n,v):
        if n not in have:have.add(n);g.initializer.append(nh.from_array(np.array(v,dtype=np.int64),n))
    for n in list(g.node):
        if n.op_type=='Gather' and n.name.endswith('emb_g/Gather'):t=[i for i in g.initializer if i.name==n.input[0]][0];e=nh.to_array(t).copy();np.save(emb,e);k=at(n);out=n.output[0];g.node.remove(n);g.initializer.remove(t);g.input.append(H.make_tensor_value_info('g',T.FLOAT,[1,e.shape[1]]));g.node.insert(k,H.make_node('Identity',['g'],[out]))
        elif n.op_type=='RandomNormalLike':
            dp='/dp/' in n.name;nm='nz_dp' if dp else 'nz';k=at(n);a,out=n.input[0],n.output[0];g.node.remove(n);g.input.append(H.make_tensor_value_info(nm,T.FLOAT,[1,2 if dp else 192,None]));const('c2',[2]);const('c3',[3]);const('c0',[0])
            for j,x in enumerate([H.make_node('Shape',[a],[nm+'_s']),H.make_node('Slice',[nm+'_s','c2','c3'],[nm+'_t']),H.make_node('Slice',[nm,'c0',nm+'_t','c2'],[out])]):g.node.insert(k+j,x)
    for n in g.node:
        if n.op_type=='Ceil' and '/dp' not in n.name:[q for q in g.node if n.input[0] in q.output][0].input[1]='dur'
    g.input.append(H.make_tensor_value_info('dur',T.FLOAT,[1,1,None]))
    for i in list(g.input):
        if i.name in('sid','length_scale'):g.input.remove(i)
    del g.value_info[:];onnx.save(m,dst)
SCO={'F':'p234 p249 p262 p264 p265','M':'p237 p241 p246 p247 p252 p255 p260 p263 p271 p272 p275 p281 p284 p285'};ENG={'F':'p225 p228 p229 p231 p233 p236 p239 p240 p244 p250 p257 p268 p276 p267 p269 p277 p282','M':'p226 p227 p232 p243 p254 p256 p258 p259 p270 p273 p274 p278 p279 p286 p287'}
def chosen():return json.load(open(PICK,encoding='utf-8'))# high: how the model makes a voice higher (measured once, for men and for women); takes: the goes that were kept, [stamp, seed, chance in the sound, chance in the timing, length] for each sentence
class Engine:
    def __init__(s,kind,threads=4):
        import onnxruntime as ort;s.kind=kind;D=KIT+('/dl/vits' if kind=='vits' else '/dl/piper');f=D+('/ctl.onnx' if kind=='vits' else '/alba.onnx')
        if not os.path.exists(f):openup(D+('/vits-vctk.onnx' if kind=='vits' else '/en_GB-alba-medium.onnx'),f,D+'/emb.npy')
        o=ort.SessionOptions();o.intra_op_num_threads=threads;o.inter_op_num_threads=1;o.enable_cpu_mem_arena=False;o.enable_mem_pattern=False;s.s=ort.InferenceSession(f,o,providers=['CPUExecutionProvider']);s.n=[i.name for i in s.s.get_inputs()]
        if kind=='vits':
            s.t={};s.spk={};s.e=np.load(D+'/emb.npy')
            for l in open(D+'/tokens.txt',encoding='utf-8'):
                a=l.rstrip('\n').rsplit(' ',1)
                if a[0] and a[0] not in s.t:s.t[a[0]]=[int(a[1])]
            s.t[' ']=[16]
            for l in open(D+'/train.txt',encoding='utf-8'):
                m=re.match(r'[^/]+/(\w+)/[^|]*\|(\d+)\|',l)
                if m:s.spk[m[1]]=int(m[2])
            s.to={g:np.mean([s.e[s.spk[k]] for k in SCO[g].split()],0)-np.mean([s.e[s.spk[k]] for k in ENG[g].split()],0) for g in'FM'};s.hi=dict(zip('MF',np.frombuffer(base64.b64decode(chosen()['high']),np.float32).reshape(2,-1)))# which way in the model's voice space is a semitone higher
        else:s.t=json.load(open(D+'/en_GB-alba-medium.onnx.json',encoding='utf-8'))['phoneme_id_map']
    def vec(s,v,up=0):g='F' if next(iter(v['mix'])) in SCO['F'] else 'M';return (sum(s.e[s.spk[k]]*w for k,w in v['mix'].items())+v.get('lean',0)*s.to[g]+(v.get('high',0)+up)*s.hi[g])[None].astype(np.float32)
    def say(s,p,v,seed,noise,nw,length=1.,slow=None,up=0):
        """slow: {place in p: how many times longer}; up: semitones higher, for a raised voice"""
        q=[(i,c) for i,c in enumerate(p) if c in s.t];ids=[] if s.kind=='vits' else [1];ids+=[0];o=len(ids)
        for _,c in q:ids+=[*s.t[c],0]
        if s.kind!='vits':ids+=[2]
        n=len(ids);r=np.random.default_rng(seed);d=np.full((1,1,n),length,dtype=np.float32)
        for j,(i,_) in enumerate(q):
            if slow and i in slow:d[0,0,o+2*j]*=slow[i];d[0,0,o+1+2*j]*=slow[i]
        one=np.array([1],np.float32);a=dict(x=np.array([ids],np.int64),input=np.array([ids],np.int64),x_length=np.array([n],np.int64),input_lengths=np.array([n],np.int64),noise_scale=one,noise_scale_w=one,scales=np.ones(3,np.float32),dur=d,nz=r.standard_normal((1,192,n*40+200),dtype=np.float32)*np.float32(noise),nz_dp=r.standard_normal((1,2,n),dtype=np.float32)*np.float32(nw))
        if s.kind=='vits':a['g']=s.vec(v,up)
        return s.s.run(None,{k:q for k,q in a.items() if k in s.n})[0].squeeze()

# ---------------------------------------------------------------- sound work
def bq(kind,f,g=0,q=.707):
    A=10**(g/40);w=2*np.pi*f/SR;c,s=np.cos(w),np.sin(w);al=s/(2*q);r=2*np.sqrt(A)*al
    b,a={'peak':([1+al*A,-2*c,1-al*A],[1+al/A,-2*c,1-al/A]),'hp':([(1+c)/2,-(1+c),(1+c)/2],[1+al,-2*c,1-al]),
     'high':([A*((A+1)+(A-1)*c+r),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-r)],[(A+1)-(A-1)*c+r,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-r]),
     'low':([A*((A+1)-(A-1)*c+r),2*A*((A-1)-(A+1)*c),A*((A+1)-(A-1)*c-r)],[(A+1)+(A-1)*c+r,-2*((A-1)+(A+1)*c),(A+1)+(A-1)*c-r])}[kind];return np.array(b)/a[0],np.array(a)/a[0]
eq=lambda x,*k,**o:lfilter(*bq(*k,**o),x)
band=lambda x,a,b,n=4:sosfilt(butter(n,[a,b],'band',fs=SR,output='sos'),x)
env=lambda x,ms=10:np.sqrt(np.convolve(x*x,np.ones(max(1,int(SR*ms/1000)))/max(1,int(SR*ms/1000)),'same')+1e-12)
def trim(x,th=-40,pre=.02,post=.07):
    e=env(x,12);k=np.where(e>e.max()*10**(th/20))[0];a=max(0,k[0]-int(pre*SR));y=x[a:min(len(x),k[-1]+int(post*SR))].copy();n=min(len(y)//4,int(.006*SR));m=min(len(y)//4,int(.03*SR));y[:n]*=np.linspace(0,1,n);y[-m:]*=np.linspace(1,0,m)**2;return y
def loud(x):
    """loudness as broadcasters count it, in short blocks so that one word can be measured too"""
    y=eq(eq(x,'high',1500,4),'hp',38,q=.5);n=int(.1*SR);y=np.pad(y,(0,max(0,n-len(y))));p=np.array([np.mean(y[i:i+n]**2) for i in range(0,len(y)-n+1,n//4)])+1e-12;L=-.691+10*np.log10(p);k=L>-60
    if not k.any():return -70.
    k&=L>-.691+10*np.log10(p[k].mean())-10;return float(-.691+10*np.log10(p[k].mean()))
peak=lambda x:float(np.abs(resample_poly(x,4,1)).max())
def limit(x,top):
    from numpy.lib.stride_tricks import sliding_window_view as sw
    n=int(.002*SR);g=np.minimum(1,top/np.maximum(sw(np.pad(np.abs(x),(n,n)),2*n+1).max(1),1e-9));r=np.exp(-1/(.06*SR));o=np.empty_like(g);c=1.
    for i,q in enumerate(g):c=min(q,1-(1-c)*r);o[i]=c
    return x*np.convolve(np.pad(o,(n//2,n-n//2-1),'edge'),np.ones(n)/n,'valid')
def squash(x,ratio=2.):
    """evens out loud and quiet words a little"""
    e=20*np.log10(env(x,18)+1e-9);g=np.minimum(0,(loud(x)-3-e)*(1-1/ratio));n=int(.03*SR);return x*10**(np.convolve(g,np.ones(n)/n,'same')/20)
def deess(x):s=sosfiltfilt(butter(2,[5200,9500],'band',fs=SR,output='sos'),x);k=np.minimum(1,.42*env(x,60)/np.maximum(env(s,6),1e-9));return x-s*(1-np.minimum(1,np.convolve(k,np.ones(66)/66,'same')))
def shift(x,k=1.,shake=0.):
    """bigger (under 1) or smaller, by playing slower or faster: the model has already spoken that much faster or slower to make up for it, so nothing is patched together. shake: the tremble of an old voice"""
    if k==1 and not shake:return x
    if k>1:x=sosfiltfilt(butter(6,10400/k,fs=SR,output='sos'),x)
    u=resample_poly(x,8,1);t=np.arange(int(len(x)/k))/SR;w=2*np.pi;p=k*(t+shake*((1-np.cos(w*5.3*t))/(w*5.3)+.6*(np.cos(1)-np.cos(w*3.1*t+1))/(w*3.1)));return np.interp(p*SR*8,np.arange(len(u)),u).astype(np.float32)
def raised(x,k):
    """thrown across a street: less chest, more edge"""
    y=eq(eq(eq(x,'hp',130),'low',300,-3*k),'peak',2300,4.5*k,q=.7);y/=np.abs(y).max()+1e-9;return np.tanh(y*(1+1.1*k))/np.tanh(1+1.1*k)
def wire(x,a,b,drive,hum,seed=1):
    """down a telephone, or out of a loudspeaker on a bus"""
    y=band(eq(band(x,a,b),'peak',1500,4,q=.8),a,b,2);y/=np.abs(y).max()+1e-9;y=band(np.tanh(y*drive)/np.tanh(drive),a*.9,b*1.06,3);n=band(np.random.default_rng(seed).standard_normal(len(y)),500,3000,2);return y+n*hum*np.minimum(1,np.minimum(np.arange(len(y)),np.arange(len(y))[::-1])/(.03*SR))
def finish(x,lufs=-17.4,top=-1.5):
    x=x-np.mean(x);x=x*10**((lufs-loud(x))/20);t=10**(top/20)
    for _ in range(3):
        if peak(x)>t:x=limit(x,t*.97);x=x*10**(min(1.5,lufs-loud(x))/20)
    p=peak(x);return (x*t/p if p>t else x).astype(np.float32)
def rasp(x,front):
    """the ch of loch and nicht, which the model was never taught: it says a k, and breath is put in where the k closes. front: as in nicht, made nearer the teeth"""
    v=env(band(x,100,700),10);k=np.where(v>v.max()*.13)[0][-1];lv=np.sqrt(np.mean(x[max(0,k-int(.12*SR)):k]**2));n=int((.10 if front else .18)*SR);r=np.random.default_rng(5).standard_normal(n+2000)
    h=sum(g*lfilter(*bq('peak',f,40,q=q),r)/100 for f,q,g in(((3300,3,1.),(4700,3,.55),(2300,3,.3)) if front else ((1150,3.5,1.),(2400,4,.22),(3600,3,.08))))[2000:];h=eq(h,'hp',700 if not front else 1500);e=np.minimum(1,np.arange(n)/(.022*SR))*np.minimum(1,np.arange(n)[::-1]/((.02 if front else .11)*SR))**1.3;h=h/np.sqrt(np.mean(h**2))*lv*(.30 if front else .5)*e
    a=k-int(.012*SR);o=x[:k+int(.012*SR)].copy();m=int(.02*SR);o[-m:]*=np.linspace(1,0,m)
    if front:
        w=eq(x[k:],'hp',1800);b=k+int(np.argmax(np.abs(w[int(.04*SR):]))+.04*SR)-int(.006*SR) if len(w)>.06*SR else len(x);t=x[b:b+int(.09*SR)].copy();t=t*min(3,.5*lv/(np.abs(t).max()+1e-9)) if len(t) else t
        y=np.zeros(max(len(o),a+n+int(.045*SR)+len(t)),np.float32);y[a+n+int(.045*SR):a+n+int(.045*SR)+len(t)]+=t
    else:y=np.zeros(max(len(o),a+n),np.float32)
    y[:len(o)]+=o;y[a:a+n]+=h;return y
def psst():
    """the one sound no model can say"""
    r=np.random.default_rng(3);n=int(.34*SR);s=sosfilt(butter(3,[4200,9800],'band',fs=SR,output='sos'),r.standard_normal(n));e=np.minimum(1,np.arange(n)/(.05*SR))*np.minimum(1,np.arange(n)[::-1]/(.02*SR));p=np.zeros(int(.05*SR));p[:160]=r.standard_normal(160)*np.exp(-np.arange(160)/30.);t=np.zeros(int(.09*SR));t[600:1300]=sosfilt(butter(2,3000,'high',fs=SR,output='sos'),r.standard_normal(700))*np.exp(-np.arange(700)/150.);return np.concatenate([p*.25,s*e*.3,t*.35]).astype(np.float32)

# ---------------------------------------------------------------- the list of recordings to make
def script():
    """[key, id, voice, words as said]; key is id, or id~voice where a line has more than one"""
    src='const m=await import("data:text/javascript;base64,"+(await import("node:fs")).readFileSync(process.argv[1]).toString("base64"));console.log(JSON.stringify([m.voiceList(),m.JOBS.map(j=>[j.id,j.k,j.act]),m.TALES.map(t=>[t[0],t[2]]),m.WHO]))'
    L,jobs,tales,who=json.loads(subprocess.run(['node','--input-type=module','-e',src,GAME+'/js/lines.js'],capture_output=True,check=True).stdout.decode('utf-8'));o=[];turn={};bodies={k:v[1] for k,v in who.items()}
    for i,who,text in L:
        if i in SAME:continue
        t=SAY.get(i,text);w=WHO.get(i,who)
        if w in VOICE:o.append([i,i,w,t]);continue
        if w in STREET:
            P=STREET[w];k=turn[w]=turn.get(w,-1)+1;V=[P[k%len(P)],P[(k+1)%len(P)]]
            if w=='hearts':V+=['shug','deek']# they fight beside you, and keep their own voices
        else:
            k=turn.get('folk',0);n=turn['folk']=k+FOLK[w];V=[P[j%len(P)] for P in(MEN,WOMEN) for j in range(k,n)]
        o+=[[i+'~'+v,i,v,t] for v in dict.fromkeys(V)]
    return o,jobs,tales,bodies
stamp=lambda s,v:hashlib.md5(json.dumps([phon(s,VOICE[v].get('glot',0)),{k:q for k,q in VOICE[v].items() if k in('eng','mix','lean')}],sort_keys=True).encode()).hexdigest()[:8]
def held(p):
    """a shouted word is held: the last strong vowel lasts longer"""
    k=p.rfind('ˈ')
    if k<0:return None
    j=k+1
    while j<len(p) and p[j] not in 'aæɑɒeəɛɜɪiɔoʊuʌ':j+=1
    return {q:1.45 for q in range(j,min(len(p),j+2)) if p[q] in 'aæɑɒeəɛɜɪiɔoʊuʌː'}
UP=lambda s,street:0 if not s.endswith('!') else 1. if street else .5# how far a voice is raised
def take(E,s,v,c,up=0):
    """one go at one sentence; c: seed, chance in the sound, chance in the timing, length"""
    V=VOICE[v];p=phon(s,V.get('glot',0));e=E['alba' if V.get('eng')=='alba' else 'vits'];x=e.say(p.replace('x','k'),V,c[0],c[1],c[2],c[3]*V.get('pace',1)*V.get('size',1),held(p) if up else None,3.5*up);return rasp(x,'ɪx' in p) if 'x' in p else x
def line(E,key,i,v,text,picks):
    """sentences put together and worked on"""
    V=VOICE[v];street=i.startswith('t_') and '~' in key;S=split(text);o=[]
    for n,s in enumerate(S):
        if s.lower().startswith('psst'):x=psst();l=-24
        else:
            k=UP(s,street);x=shift(trim(take(E,s,v,picks[n],k)),V.get('size',1),V.get('shake',0));x=trim(raised(x,k) if k else x);l=-18+k
        x=x*10**((l-loud(x))/20)
        if n:
            q=len(S[n-1].split());g=V.get('gap',.2)*(.62 if q<3 else 1)*(.7 if S[n-1][-1]=='!' else 1.08 if S[n-1][-1]=='?' else 1)*(1+.12*np.sin(n*2.3+len(text)));o.append(np.zeros(int(max(.09,g-.09)*SR),np.float32))
        o.append(x)
    x=np.concatenate(o);x=eq(x,'hp',75);x=eq(x,'low',220,V['low']) if V.get('low') else x;x=eq(eq(x,'peak',3100,1.8,q=.8),'high',6500,1.5);x=deess(squash(x))
    if i in PHONE:x=wire(x,330,3300,2.4,.006)
    elif V.get('fx')=='pa':x=wire(x,240,5600,1.7,.002)
    return finish(x)

class Engines(dict):
    def __missing__(s,k):s[k]=Engine(k);return s[k]

# ---------------------------------------------------------------- listening: what a speech recogniser makes of a recording, compared sound by sound, so that "hoose" heard as "whose" is right
def bare(p):
    p=re.sub(r'[ˈˌː .,!?;:ʲ̩]','',p)
    for a,b in(('tʃ','C'),('dʒ','J'),('aɪ','I'),('aʊ','W'),('oʊ','o'),('ɔɪ','Y'),('eɪ','e'),('ɚ','əɹ'),('ɜ','əɹ'),('ɾ','t'),('ʔn','tən'),('ʔ','t'),('ᵻ','ɪ'),('ɐ','ə'),('ʌ','ə'),('ɔ','ɑ'),('ʊ','u'),('i','ɪ'),('x','k'),('əɹɹ','əɹ')):p=p.replace(a,b)
    return p
def dist(a,b):
    """how many sounds are wrong; one vowel for another counts half, for vowels are what an accent changes"""
    V='əɪɛæɑueoIW';d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        q=d[0];d[0]=i
        for j,y in enumerate(b,1):c=0 if x==y else .5 if x in V and y in V else 1;q,d[j]=d[j],min(d[j]+1,d[j-1]+1,q+c)
    return d[-1]
def number(m):
    n=int(m[0].replace(',',''))
    if n<100:return two(n)
    if 1100<=n<=2099 and not 2000<=n<=2009:return two(n//100)+(' '+two(n%100) if n%100 else ' hundred')
    if n<1000:return two(n//100)+' hundred'+(' and '+two(n%100) if n%100 else '')
    return two(n//1000)+' thousand'+(' '+number([str(n%1000)]) if n%1000 else '') if n<100000 else 'million'
def heardas(t):t=re.sub(r'(\d+)(st|nd|rd|th)\b',r'\1',t.replace("'",'’').replace('%',' percent').replace('-',' ').replace('&',' and '));return phon(re.sub(r'[^A-Za-z’ .,!?]',' ',re.sub(r'\d[\d,]*',number,t)))
def wrong(want,heard):a=bare(want);b=bare(heardas(heard)) if heard.strip() else '';return round(dist(a,b)/max(1,len(a)),3)
class Ear:
    def __init__(s,name):
        from faster_whisper import WhisperModel;s.m=WhisperModel(KIT+'/dl/whisper-'+name,device='cpu',compute_type='int8',cpu_threads=4)
    def __call__(s,x,beam=1):y=np.concatenate([np.zeros(4800,np.float32),resample_poly(x,320,441).astype(np.float32),np.zeros(8000,np.float32)]);q,_=s.m.transcribe(y,language='en',beam_size=beam,temperature=0,condition_on_previous_text=False,without_timestamps=True);return ' '.join(k.text.strip() for k in q)
def pitch(x):
    """middle of the voice in Hz, and how far it moves in semitones"""
    import parselmouth as pm;f=pm.Sound(x.astype(np.float64),SR).to_pitch_ac(time_step=.01,pitch_floor=60,pitch_ceiling=420).selected_array['frequency'];f=f[f>0]
    return (0,0) if len(f)<5 else (float(np.median(f)),float(12*np.log2(np.percentile(f,95)/np.percentile(f,5))))

# ---------------------------------------------------------------- the audition
GOES=int(os.environ.get('GOES',8));FROM=int(os.environ.get('FROM',0));AGAIN=set(os.environ.get('AGAIN','').split());said=lambda s:not s.lower().startswith('psst')
def goes(key,n):
    """the same goes every time for the same line: seed, chance in the sound, chance in the timing, length"""
    for j in range(FROM,FROM+GOES):h=hashlib.md5(f'{key}/{n}/{j}'.encode()).digest();yield [int.from_bytes(h[:3],'big'),round(.45+.3*h[3]/255,2),round(.55+.45*h[4]/255,2),round(.94+.12*h[5]/255,2)]
def picks():return chosen()['takes']
def todo():
    P=picks();o=[]
    for key,i,v,t in script()[0]:
        for n,s in enumerate(split(t)):
            p=P.get(key,[]);
            if said(s) and (key in AGAIN or f'{key}/{n}' in AGAIN or n>=len(p) or not p[n] or p[n][0]!=stamp(s,v)):o.append([key,i,v,n,s])
    return o
def step_say():
    E=Engines();o=[];f=open(OUT+'/goes.raw','wb');at=0
    for key,i,v,n,s in todo():
        for j,c in enumerate(goes(key,n),FROM):x=shift(trim(take(E,s,v,c,UP(s,i.startswith('t_') and '~' in key))),VOICE[v].get('size',1));x=x*10**((-20-loud(x))/20);x=(np.clip(x,-1,1)*32767).astype(np.int16);f.write(x.tobytes());o.append([key,n,j,at,len(x),c]);at+=len(x)
        if len(o)%240==0:print(len(o),'goes',flush=True)
    f.close();json.dump(o,open(OUT+'/goes.json','w'));print(len(o),'goes, together',round(at/SR/60),'minutes')
def clips():
    z=np.memmap(OUT+'/goes.raw',np.int16,'r')
    for g in json.load(open(OUT+'/goes.json')):yield g,z[g[3]:g[3]+g[4]].astype(np.float32)/32768
def step_judge():
    try:import mos,accent
    except ImportError:mos=accent=None
    o={}
    for g,x in clips():
        h,r=pitch(x);o[f'{g[0]}/{g[1]}/{g[2]}']=[round(mos.score(x,SR),3) if mos else 4,round(accent.probs(x,SR)[2]['scotland'],3) if accent else 0,round(h),round(r,1),round(g[4]/SR,2)]
        if len(o)%600==0:print(len(o),'judged',flush=True)
    json.dump(o,open(OUT+'/judged.json','w'))
def rank(J,H,key,n):
    """best first. Natural, Scottish, lively, no odd length or height, and understood"""
    k=[(j,J[f'{key}/{n}/{j}']) for j in range(FROM,FROM+GOES) if f'{key}/{n}/{j}' in J];L=np.median([q[4] for _,q in k]);F=np.median([q[2] for _,q in k]);o=[]
    for j,q in k:
        a=q[0]+.7*q[1]+.018*min(q[3],12)-1.2*max(0,abs(np.log(q[4]/L))-.1)-.03*max(0,abs(12*np.log2(max(q[2],50)/max(F,50)))-1.5);h=H.get(f'{key}/{n}/{j}');o.append((a-(2.2*min(h[0],.6) if h else 1.2),j))
    return [j for _,j in sorted(o,reverse=True)]
def step_hear():
    E=Ear('base.en');J=json.load(open(OUT+'/judged.json'));H={};G={f'{g[0]}/{g[1]}/{g[2]}':x for g,x in ((g,(g[3],g[4])) for g in json.load(open(OUT+'/goes.json')))};z=np.memmap(OUT+'/goes.raw',np.int16,'r');T=todo()
    for a,(key,i,v,n,s) in enumerate(T):
        for more in[4]*int(os.environ.get('HEAR',3)):
            for j in [j for j in rank(J,{},key,n) if f'{key}/{n}/{j}' not in H][:more]:k=f'{key}/{n}/{j}';b,l=G[k];h=E(z[b:b+l].astype(np.float32)/32768);H[k]=[wrong(phon(s),h),h]
            if min(H[q][0] for q in H if q.startswith(f'{key}/{n}/'))<.12:break# somebody was understood: enough
        if a%100==0:print(a,'of',len(T),'sentences heard',flush=True)
    json.dump(H,open(OUT+'/heard.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
def step_pick():
    J=json.load(open(OUT+'/judged.json'));H=json.load(open(OUT+'/heard.json',encoding='utf-8'));P=picks();bad=[]
    for key,i,v,n,s in todo():
        j=rank(J,H,key,n)[0];p=P.setdefault(key,[]);p+=[None]*(n+1-len(p));p[n]=[stamp(s,v),*list(goes(key,n))[j-FROM]];h=H[f'{key}/{n}/{j}']
        if h[0]>.3:bad.append((h[0],key,s,h[1]))
    C=chosen();live={r[0] for r in script()[0]};C['takes']={k:P[k] for k in sorted(P) if k in live};json.dump(C,open(PICK,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'));print(len(bad),'sentences the recogniser made little of on their own');[print('  ',*b,sep=' | ') for b in sorted(bad,reverse=True)[:60]]
def build(only=None):
    E=Engines();P=picks();f=OUT+'/lines.npz';o=dict(np.load(f)) if only and os.path.exists(f) else {}
    for key,i,v,t in script()[0]:
        if only and key not in only and i not in only and v not in only:continue
        o[key]=(line(E,key,i,v,t,[p and p[1:] for p in P[key]]+[None])*32767).astype(np.int16)
    np.savez(f,**o);n=sum(len(x) for x in o.values())/SR;print(len(o),'recordings,',round(n),'seconds')
def check(name='base.en',only=None):
    z=np.load(OUT+'/lines.npz');f=OUT+'/check.json';C=json.load(open(f,encoding='utf-8')) if os.path.exists(f) else {};E=Ear(name)
    for key,i,v,t in script()[0]:
        if only and key not in only and i not in only and v not in only:continue
        h=E(z[key].astype(np.float32)/32768,5);C.setdefault(key,{})[name]=[wrong(' '.join(phon(s) for s in split(t) if said(s)),h),h]
    json.dump(C,open(f,'w',encoding='utf-8'),ensure_ascii=False,indent=0)

# ---------------------------------------------------------------- the files: one for each part of town, one for the street
PACKS={'gorgie':'shutter scarves thief guard big derby o_flag o_toon','west':'clock rugby tram s_diggers s_fifteen s_murray s_tyne s_farm s_fans s_scores','castle':'heart tour gun sanctuary randolph o_leith','mile':'s_witch s_honours s_ball s_maggie s_bobby s_brodie s_loch s_scott s_clock s_ribbon s_fringe s_tram','leith':'walk every hibs o_hill t_eck s_boundary s_vote','hill':'climb celtic o_hame t_big s_holyrood s_hutton s_coffins','hame':'gran hame last'}
AFTER={'hame':'celtic'}# only wanted once this job is done
PIP=.06;GAP=.13;KBPS=36# a few kilobits more than the usual 32, which would throw away everything over 8 kHz
def mp3(x,kbps=KBPS):
    import lameenc;e=lameenc.Encoder();e.set_vbr(3);e.set_vbr_mean_bitrate_kbps(kbps);e.set_in_sample_rate(SR);e.set_out_sample_rate(SR);e.set_channels(1);e.set_quality(2);e.silence();return bytes(e.encode((np.clip(x,-1,1)*32767).astype(np.int16).tobytes())+e.flush())
def pack():
    z=np.load(OUT+'/lines.npz');R,jobs,tales,bodies=script();home={w:k for k,v in PACKS.items() for w in v.split()};D=GAME+'/snd/voice';os.makedirs(D,exist_ok=True)
    of=lambda i:home.get(i.split('_')[0]) or home.get('_'.join(i.split('_')[:2])) or 'street';M={}
    for key,i,v,t in R:M.setdefault(of(i),[]).append((i,key,v))
    packs={};whole=0
    for k in [*PACKS,'street']:
        n=int(PIP*SR);p=np.arange(90)/SR;x=[np.zeros(n-45,np.float32),(.6*np.sin(2*np.pi*1800*(p-45/SR)+np.pi/2)*np.hanning(90)).astype(np.float32),np.zeros(int(.3*SR),np.float32)];at=sum(map(len,x));m={}
        for i,key,v in M[k]:
            y=z[key].astype(np.float32)/32768;q=[round(at/SR-.015,3),round(len(y)/SR+.03,3)]
            if '~' in key:m.setdefault(i,[]).append(q+[int(v in WOMEN),list(VOICE).index(v)]+([bodies[v]] if v in bodies else []))# start, length, a woman, which voice, and whose
            else:
                m[i]=q
                if ALSO.match(i):m[i+'_0']=q# the game asks for these by the longer name
            x+=[y,np.zeros(int(GAP*SR),np.float32)];at+=len(y)+int(GAP*SR)
        for a,b in SAME.items():
            if b in m:m[a]=m[b][0][:2]
        b=mp3(np.concatenate(x));f=k+'.mp3';open(D+'/'+f,'wb').write(b);packs[k]={'f':f,'m':m};whole+=len(b);print(k,len(M[k]),'recordings',round(at/SR),'s',round(len(b)/1000),'KB')
    I=json.load(open(GAME+'/data/t/index.json'));A={}
    add=lambda k,p:A.setdefault(k,[]).append(p) if p not in A.get(k,[]) else None
    for j,k,_ in jobs:add(k,of(j))
    for t,(la,lo) in tales:
        X=(lo+3.2335)*62370;Z=-(la-55.9385)*110574
        for k,d in I.items():
            if abs(X-d['o'][0]-30)<=445 and abs(Z-d['o'][1])<=325:add(k,of('s_'+t+'_0'))
    for k in A:A[k].sort(key=lambda p:p not in AFTER)# what is only wanted later goes first once its time has come
    json.dump({'rate':SR,'pip':PIP,'packs':packs,'at':A,'after':AFTER},open(D+'/map.json','w'),separators=(',',':'));print('together',round(whole/1e6,2),'MB; districts',A)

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
 'train':dict(f='field/scott.mp3',a=2,n=34,fade=(1.5,4),loud=-22,kbps=64,ch=2,lo=50),
 'tin':dict(f='field/can.mp3',a=15.7,n=9.4,fade=(.1,.8),loud=-24,kbps=48,lo=220),
 'roar':dict(f='field/selhurst.mp3',a=219.3,n=14,fade=(.3,2.5),loud=-18,kbps=64,ch=2,lo=70),
 'pub':dict(f='field/lamb.mp3',a=(61,136,161),n=22,loop=1.6,loud=-22,kbps=64,ch=2,lo=90),
 'kirk':dict(f='field/giles.mp3',a=97,n=18,loop=1.6,loud=-23,kbps=64,ch=2,lo=90),
 'meadows':dict(f='field/meadows.mp3',a=57,n=30,loop=1.6,loud=-23,kbps=64,ch=2,lo=80)}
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
    c=sys.argv[2];a=sys.argv[3:]
    if c=='choose':
        for q in('_say','_judge','_hear','_pick'):subprocess.run([sys.executable,'-I',os.path.abspath(__file__),KIT,q],check=True)# one model in memory at a time
    else:{'_say':step_say,'_judge':step_judge,'_hear':step_hear,'_pick':step_pick,'build':lambda:build(a),'check':lambda:check(a[0] if a else 'base.en',a[1:]),'pack':pack,'real':lambda:real(a)}[c]()
