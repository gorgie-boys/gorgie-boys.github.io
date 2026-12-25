#!/usr/bin/env python3
"""The cutting room for a Mac with nothing installed: what tools/voices.py does, with python's own library and afconvert.

Every voice is a real person's, cut from a public recording. Nothing here makes, copies or changes a voice: a low cut, one level for
everybody, the loudest peaks held, short fades, as in voices.py. No mp3 that exists is touched: new clips of a speaker go into a further
file, snd/voice/<body>-2.m4a, which map.json lists under "more" (js/voice.js fetches it after the first one).

  python3 tools/voices_mac.py KIT fetch ADDRESS|FILE A B [out.wav]   only those seconds, with .3 s more at each end
  python3 tools/voices_mac.py KIT cut LIST.json [id ...]             to the words with .06 s of room, 24 kHz, into KIT/clips
  python3 tools/voices_mac.py KIT check [id ...] [--json]            measures what was cut (nothing after it: everything in KIT/clips)
  python3 tools/voices_mac.py KIT add LIST.json id ...               writes the chosen ones into tools/voices.json as "file":2
  python3 tools/voices_mac.py KIT pack                               makes the .m4a files and map.json from voices.json and js/lines.js
  python3 tools/voices_mac.py KIT times                              unpacks the .m4a files and measures where each clip really lies
  python3 tools/voices_mac.py KIT prove                              this port against tones and against the 205 clips made by voices.py
  python3 tools/voices_mac.py KIT same LIST.json                     cuts clips the game has already once more, and holds them against its mp3s
  python3 tools/voices_mac.py KIT clean                              throws away what was fetched (KIT/got), keeps the clips

LIST.json: [{"id":"M05.10","words":"...","src":"https://... .wav","piece":"ES2014b.Headset-0","a":455.0,"b":455.68,"ch":"mix","licence":"CC BY 4.0"}, ...]
  licence: needed by add; public domain, CC0 or CC BY, nothing else.
  others: addresses of the other people's microphones in the same meeting (AMI), to see whether one of them is as loud over the same words.
  a and b: the seconds where the words begin and end. ch, for a stereo recording: mix (if left out), left or right.
KIT is a folder outside the game. GAME=<folder> in front works on another copy of the game.
"""
import array, ast, fcntl, hashlib, json, math, os, re, shutil, subprocess, sys, time, urllib.error, urllib.request, wave
from collections import deque
from concurrent.futures import ProcessPoolExecutor
from operator import mul

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.environ.get('GAME') or os.path.dirname(HERE)
KIT = ''
# the measure is voices.py's own: read from it, so that there is one place to change it
WANT = ('SR', 'LOUD', 'TOP', 'PIP', 'GAP', 'AFTER', 'RADIO')
for _n in ast.parse(open(HERE + '/voices.py', encoding='utf-8').read()).body:
    if isinstance(_n, ast.Assign) and getattr(_n.targets[0], 'id', '') in WANT: globals()[_n.targets[0].id] = ast.literal_eval(_n.value)
ROOM, MORE = .06, .3                                       # round the words; and what is fetched beyond that, to know the room by
KBPS = 48000
HEAR = .95                                                 # LAME turns everything down to .95 (-.45 dB): the mp3s lie at -20.04. So do these files, or they would stand out
BIG, KEEP, FREE = 120e6, 400e6, 1500e6                     # one file at most, all that is kept, what the disk must have left
db = lambda p: 10 * math.log10(max(p, 1e-12))

# ---------------------------------------------------------------- files
def load(f):
    """a WAV as [rate, channels], each channel a list of numbers from -1 to 1"""
    return parse(open(f, 'rb').read())
def head(b):
    """from the first bytes of a WAV: rate, channels, bytes a sample, float or not, where the sound begins, how many bytes of it"""
    if b[:4] not in (b'RIFF', b'RF64') or b[8:12] != b'WAVE': raise ValueError('not a WAV: ' + repr(b[:16]))
    i, f = 12, None
    while i + 8 <= len(b):
        k, n = b[i:i + 4], int.from_bytes(b[i + 4:i + 8], 'little')
        if k == b'fmt ':
            t, ch = (int.from_bytes(b[i + q:i + q + 2], 'little') for q in (8, 10))
            if t == 0xfffe: t = int.from_bytes(b[i + 32:i + 34], 'little')
            f = int.from_bytes(b[i + 12:i + 16], 'little'), ch, int.from_bytes(b[i + 22:i + 24], 'little') // 8, t == 3
            if t not in (1, 3): raise ValueError('a WAV with packed sound inside, kind %d' % t)
        if k == b'data': return *f, i + 8, n
        i += 8 + n + n % 2
    raise ValueError('no sound in the first bytes')
def numbers(b, ch, w, fl):
    b = b[:len(b) // (ch * w) * ch * w]
    if w == 3: v = [int.from_bytes(b[i:i + 3], 'little', signed=True) / 8388608 for i in range(0, len(b), 3)]
    else:
        a = array.array({(2, False): 'h', (4, False): 'i', (4, True): 'f', (1, False): 'B'}[w, fl], b)
        k = 1 if fl else 1 / {1: 128, 2: 32768, 4: 2147483648}[w]
        v = [(q - 128) * k for q in a] if w == 1 else [q * k for q in a]
    return [v[c::ch] for c in range(ch)]
def parse(b):
    sr, ch, w, fl, at, n = head(b[:65536] if len(b) > 65536 else b); return sr, numbers(b[at:at + n] if n < 0xffffff00 else b[at:], ch, w, fl)
def save(f, x, sr=None):
    os.makedirs(os.path.dirname(os.path.abspath(f)), exist_ok=True)
    with wave.open(f, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr or SR)
        w.writeframes(array.array('h', [int(max(-1, min(1, v)) * 32767) for v in x]).tobytes())
def run(*a):
    p = subprocess.run([str(q) for q in a], capture_output=True, text=True)
    if p.returncode: raise RuntimeError(' '.join(map(str, a[:1])) + ': ' + (p.stderr or p.stdout).strip()[:300])
    return p.stdout
def unpacked(f):
    """an mp3 or m4a, as the Mac plays it, at 24 kHz"""
    t = f'{KIT}/tmp-{os.getpid()}-{hashlib.sha1(f.encode()).hexdigest()[:8]}.wav'
    run('afconvert', '-f', 'WAVE', '-d', f'LEI16@{SR}', '-c', 1, f, t); x = load(t)[1][0]; os.remove(t); return x

# ---------------------------------------------------------------- fetching: only the seconds that are wanted
def room():
    if shutil.disk_usage(KIT).free < FREE: sys.exit('the disk is nearly full: stopped')
    if sum(os.path.getsize(f'{KIT}/got/{f}') for f in os.listdir(KIT + '/got')) > KEEP: sys.exit('KIT/got holds more than 400 MB: run clean')
def ask(u, a, b):
    """one question at a time and two seconds apart, whoever works in this KIT: groups.inf.ed.ac.uk shuts the door on anybody quicker"""
    with open(KIT + '/net.lock', 'a') as l:
        fcntl.flock(l, fcntl.LOCK_EX); time.sleep(max(0, min(2, 2 - time.time() + os.path.getmtime(KIT + '/net.lock'))))
        try: return _ask(u, a, b)
        finally: os.utime(KIT + '/net.lock')
def _ask(u, a, b):
    """bytes a to b of an address. A server that is busy is asked again, more slowly each time; one that would send the whole file is not read"""
    for n in range(8):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers={'Range': f'bytes={a}-{b}'}), timeout=60) as r:
                if r.status != 206: raise ValueError('this server does not give a piece of a file: ' + u)
                return r.read(b - a + 1), int(r.headers['Content-Range'].split('/')[-1])
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            if isinstance(e, urllib.error.HTTPError) and e.code not in (429, 500, 502, 503, 504): raise
            if n == 7: raise
            time.sleep(min(60, 4 * 2 ** n))
def fetch(src, a, b, ch='mix'):
    """the seconds a to b with MORE at each end: rate, numbers, and how many seconds before a they begin"""
    os.makedirs(KIT + '/got', exist_ok=True); room(); web = src.startswith('http'); a0 = max(0, a - MORE)
    if web and re.search(r'\.mp3($|\?)', src, re.I): sr, c, t0 = mp3piece(src, a0, b + MORE)
    elif web:
        h = f'{KIT}/got/{hashlib.sha1(src.encode()).hexdigest()[:12]}'
        if not os.path.exists(h + '.head'): open(h + '.head', 'wb').write(ask(src, 0, 4095)[0])
        sr, n, w, fl, at, size = head(open(h + '.head', 'rb').read()); f = n * w; i, j = int(a0 * sr), min(math.ceil((b + MORE) * sr), size // f or 1 << 60)
        p = f'{h}-{i}-{j}.pcm'
        if not os.path.exists(p):
            d = ask(src, at + i * f, at + j * f - 1)[0]
            if len(d) < (j - i) * f: raise ValueError('too few bytes came')
            open(p, 'wb').write(d)
        c = numbers(open(p, 'rb').read(), n, w, fl); t0 = i / sr
    else:
        p = src
        if not (src.lower().endswith('.wav') and open(src, 'rb').read(4) == b'RIFF'):# anything the Mac can play, unpacked once
            p = f'{KIT}/got/{hashlib.sha1(os.path.abspath(src).encode()).hexdigest()[:12]}.wav'
            if not os.path.exists(p):
                o = run('afinfo', src); secs = float(re.search(r'duration: ([\d.]+)', o).group(1)); r, n = (float(re.search(q, o).group(1)) for q in (r'(\d+) Hz', r'(\d+) ch'))
                run('afconvert', '-f', 'WAVE', '-d', 'LEI16' if secs * r * n * 2 < 150e6 else f'LEI16@{SR}', src, p)
        with open(p, 'rb') as q:
            sr, n, w, fl, at, size = head(q.read(65536)); f = n * w; i = int(a0 * sr); q.seek(at + i * f); c = numbers(q.read((math.ceil((b + MORE) * sr) - i) * f), n, w, fl); t0 = i / sr
    x = c[0] if len(c) == 1 or ch == 'left' else c[1] if ch == 'right' else [sum(q) / len(c) for q in zip(*c)]
    return sr, x, a - t0
RATES = {3: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], 2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160]}
def frame(b, i):
    """the mp3 frame that begins at byte i: bits a second, rate, samples; or nothing"""
    if i + 4 > len(b) or b[i] != 255 or b[i + 1] & 0xe6 != 0xe2: return None
    v, r, s = b[i + 1] >> 3 & 3, b[i + 2] >> 4, b[i + 2] >> 2 & 3
    if v == 1 or r in (0, 15) or s == 3: return None
    return RATES[3 if v == 3 else 2][r] * 1000, [44100, 48000, 32000][s] // {3: 1, 2: 2, 0: 4}[v], 1152 if v == 3 else 576
def mp3piece(u, a, b):
    """seconds out of an mp3 of one steady bit rate, without the rest of it. The place in the file says the time, to one frame (.026 s)"""
    h = f'{KIT}/got/{hashlib.sha1(u.encode()).hexdigest()[:12]}'
    if not os.path.exists(h + '.head'):
        d = ask(u, 0, 65535)[0]; skip = (sum((d[6 + k] & 127) << 7 * (3 - k) for k in range(4)) + 10) if d[:3] == b'ID3' else 0
        if skip > len(d) - 4096: d = ask(u, skip, skip + 8191)[0]; base = skip; skip = 0
        else: base = 0
        i = next(i for i in range(skip, len(d)) if frame(d, i) and frame(d, i + 144 * frame(d, i)[0] * frame(d, i)[2] // 1152 // frame(d, i)[1] + (d[i + 2] >> 1 & 1)))
        json.dump([base + i, *frame(d, i), b'Xing' in d[i:i + 200], b'Info' in d[i:i + 200] and b'LAME' in d[i:i + 400] or b'Lavc' in d[i:i + 400]], open(h + '.head', 'w'))
    z, br, sr, n, vbr, tag = json.load(open(h + '.head'))
    if vbr: raise ValueError('an mp3 of changing bit rate: fetch the whole file (120 MB at most) and give its name')
    L = n * br / 8 / sr; k = max(0, int((a - .5) * sr / n)); e = math.ceil(b * sr / n) + 4; p = f'{h}-{k}-{e}.mp3'
    if not os.path.exists(p): open(p, 'wb').write(ask(u, z + int(k * L), z + int(e * L))[0])
    d = open(p, 'rb').read(); i = next(i for i in range(len(d)) if frame(d, i) == (br, sr, n) and frame(d, i + int(L) + (d[i + 2] >> 1 & 1)) == (br, sr, n))
    k = round((int(k * L) + i) / L); q, o = p[:-4] + '.cut.mp3', p[:-4] + '.wav'
    if not os.path.exists(o): open(q, 'wb').write(d[i:]); run('afconvert', '-f', 'WAVE', '-d', 'LEI16', q, o); os.remove(q)
    r, c = load(o); t = k * n / sr; s = int(max(0, a - t) * r); m = math.ceil((b - t) * r)
    return r, [y[s:m] for y in c], t + s / r

# ---------------------------------------------------------------- sound work, the same sums as voices.py
def bq(kind, f, g=0, q=.707):
    A = 10 ** (g / 40); w = 2 * math.pi * f / SR; c, s = math.cos(w), math.sin(w); al = s / (2 * q); r = 2 * math.sqrt(A) * al
    b, a = {'hp': ([(1 + c) / 2, -(1 + c), (1 + c) / 2], [1 + al, -2 * c, 1 - al]), 'lp': ([(1 - c) / 2, 1 - c, (1 - c) / 2], [1 + al, -2 * c, 1 - al]),
            'high': ([A * ((A + 1) + (A - 1) * c + r), -2 * A * ((A - 1) + (A + 1) * c), A * ((A + 1) + (A - 1) * c - r)],
                     [(A + 1) - (A - 1) * c + r, 2 * ((A - 1) - (A + 1) * c), (A + 1) - (A - 1) * c - r])}[kind]
    return [v / a[0] for v in b], [v / a[0] for v in a]
def eq(x, *k, **o):
    (b0, b1, b2), (_, a1, a2) = bq(*k, **o); u = v = 0.; y = []; add = y.append
    for q in x: p = b0 * q + u; u = b1 * q - a1 * p + v; v = b2 * q - a2 * p; add(p)
    return y
weigh = lambda x: eq(eq(x, 'high', 1500, 4), 'hp', 38, q=.5)
def loud(x):
    y = weigh(x); n = int(.1 * SR); y += [0.] * (n - len(y)); s = [0.]; t = 0.
    for v in y: t += v * v; s.append(t)
    p = [(s[i + n] - s[i]) / n + 1e-12 for i in range(0, len(y) - n + 1, n // 4)]; k = [v for v in p if -.691 + db(v) > -60]
    if not k: return -70.
    g = -.691 + db(sum(k) / len(k)) - 10; k = [v for v in k if -.691 + db(v) > g]; return -.691 + db(sum(k) / len(k))
def limit(x, top):
    n = int(.002 * SR); N = len(x); h = [abs(v) for v in x]
    if max(h) <= top: return list(x)
    r = math.exp(-1 / (.06 * SR)); c = 1.; o = []; w = deque(); j = 0
    for i in range(N):
        while j < min(N, i + n + 1):
            while w and h[w[-1]] <= h[j]: w.pop()
            w.append(j); j += 1
        while w[0] < i - n: w.popleft()
        c = min(1, top / max(h[w[0]], 1e-9), 1 - (1 - c) * r); o.append(c)
    e = [o[0]] * (n // 2) + o + [o[-1]] * (n - n // 2 - 1); s = sum(e[:n]); y = []
    for i in range(N):
        y.append(x[i] * s / n)
        if i + n < len(e): s += e[i + n] - e[i]
    return y
def finish(x):
    x = eq(x, 'hp', 75, q=math.sqrt(.5)); a, b = int(.045 * SR), int(.055 * SR); N = len(x)
    for i in range(a): x[i] *= math.sin(math.pi / 2 * i / (a - 1)) ** 2
    for i in range(b): x[N - b + i] *= math.cos(math.pi / 2 * i / (b - 1)) ** 2
    for _ in range(3): g = 10 ** ((LOUD - loud(x)) / 20); x = limit([v * g for v in x], 10 ** (TOP / 20))
    return x
def resample(x, sr):
    if sr == SR: return list(x)
    g = math.gcd(sr, SR); up, dn = SR // g, sr // g; k = min(1, up / dn); H = math.ceil(32 / k); f = .95 * k
    i0 = lambda z: sum((z / 2) ** (2 * m) / math.factorial(m) ** 2 for m in range(25)); T = []
    for p in range(up):# one set of weights for each place between two samples
        h = []
        for j in range(1 - H, H + 1):
            t = p / up - j; u = 1 - (t / H) ** 2; h.append((math.sin(math.pi * f * t) / (math.pi * f * t) if t else 1.) * (i0(8.6 * math.sqrt(u)) if u > 0 else 0))
        s = sum(h); T.append([v / s for v in h])
    z = [0.] * H + list(x) + [0.] * (H + 1); y = []
    for m in range(len(x) * up // dn): i, p = divmod(m * dn, up); y.append(sum(map(mul, T[p], z[i + 1:i + 2 * H + 1])))
    return y

# ---------------------------------------------------------------- cutting and measuring
def cut(c):
    """one clip: the words with ROOM, as they were recorded, and the same with MORE at each end to know the room by"""
    sr, x, lead = fetch(c['src'], c['a'] - ROOM, c['b'] + ROOM, c.get('ch', 'mix')); a, b = c['a'], c['b']
    if lead < MORE: x = [0.] * round((MORE - lead) * sr) + x                                              # the recording begins here
    n = round((b - a + 2 * ROOM + 2 * MORE) * sr); x = x[:n] + [0.] * (n - len(x)); i, j = int((MORE + ROOM) * sr), int((MORE + ROOM + b - a) * sr)
    w = [round(v * 32768) for v in x[i:j]]; top = max(map(abs, w)); flat = run_ = 1; flats = 0
    for p, q in zip(w, w[1:]):# a flat top, or several samples at the very end of the scale: the recording was overloaded
        run_ = run_ + 1 if (p == q or min(abs(p), abs(q)) > 32600) and abs(q) > .97 * top and top > 3000 else 1; flats += run_ == 3
    y = resample(x, sr); k = round(MORE * SR); m = round((b - a + 2 * ROOM) * SR)
    save(f"{KIT}/wide/{c['id']}.wav", y); save(f"{KIT}/clips/{c['id']}.wav", y[k:k + m])
    if c.get('others'):# the microphones of the other people in the room, over the same seconds. They are not set alike, so a high number is a question for the transcript, a low one an answer
        l = []
        for u in c['others']: s, z, d = fetch(u, a, b); z = resample(z, s); l.append(loud(z[round(d * SR):round((d + b - a) * SR)]))
        c = {**c, 'others_dB': round(max(l) - loud(y[k:k + m]), 1)}
    json.dump({**c, 'rate': sr, 'source_peak_dB': round(20 * math.log10(max(top, 1) / 32768), 1), 'overloads': flats}, open(f"{KIT}/clips/{c['id']}.json", 'w'), ensure_ascii=False)
    return c['id']
def pitch(x):
    """middle pitch in Hz, over the parts that have one, and how much of the clip that is"""
    y = eq(eq(x, 'lp', 900), 'lp', 900)[::4]; r = SR / 4; n = 240; lo, hi = int(r / 400), int(r / 60); F = []; E = []; tot = 0
    for i in range(0, len(y) - n - hi, 120):
        a = y[i:i + n]; e = sum(map(mul, a, a)); E.append((e, i))
    top = max(E)[0] if E else 0
    for e, i in E:
        if e < top * .01: continue
        tot += 1; a = y[i:i + n]; c = []
        for l in range(lo, hi):
            b = y[i + l:i + l + n]; c.append(sum(map(mul, a, b)) / math.sqrt(e * sum(map(mul, b, b)) + 1e-12))
        m = max(c)
        if m < .6: continue
        k = next(k for k in range(1, len(c) - 1) if c[k] > .88 * m and c[k] >= c[k - 1] and c[k] >= c[k + 1] or k == len(c) - 2); F.append(r / (lo + k))
    F.sort(); return (round(F[len(F) // 2]) if F else 0), round(len(F) / tot, 2) if tot else 0
def level(y): return -.691 + db(sum(v * v for v in y) / max(1, len(y)))
parts = lambda y, n: [level(y[i:i + n]) for i in range(0, max(1, len(y) - n + 1), n // 4)]
def about(x):
    """what can be said of a finished clip by itself"""
    n = int(.04 * SR); L = loud(x); w = weigh(x); h = eq(eq(x, 'hp', 5000, q=.5412), 'hp', 5000, q=1.3066); f, v = pitch(x)
    return {'secs': round(len(x) / SR, 3), 'loud': round(L, 2), 'peak': round(20 * math.log10(max(map(abs, x))), 2), 'above5k_pct': round(100 * sum(v * v for v in h) / sum(v * v for v in x), 2),
            'pitch': f, 'voiced': v, 'first40': round(level(w[:n]) - L, 1), 'last40': round(level(w[-n:]) - L, 1)}
def settled(x):
    """weigh(), with a mirrored .2 s in front: from a standing start the filters answer a slow swing or an offset in the recording with a thump of their own, read as a sound before the words"""
    n = min(len(x) - 1, int(.2 * SR)); return weigh([2 * x[0] - v for v in x[n:0:-1]] + x)[n:]
def measure(i):
    x = load(f'{KIT}/clips/{i}.wav')[1][0]; W = settled(load(f'{KIT}/wide/{i}.wav')[1][0]); m = json.load(open(f'{KIT}/clips/{i}.json')); L = loud(x); y = finish(x); save(f'{KIT}/done/{i}.wav', y)
    n = int(.04 * SR); k = int((MORE + ROOM - .02) * SR); w = W[round(MORE * SR):][:len(x)]; r = about(y); raw = round(level(w[:n]) - L, 1), round(level(w[-n:]) - L, 1)
    q = parts(W[:k], 1440), parts(W[-k:], 1440)
    # the .34 s before and after the words, against the words: noise is the quietest .06 s in there, worst the loudest .06 s (somebody else, or the same person talking on)
    o = {'id': i, **r, 'gain': round(LOUD - L, 1), 'noise_before': round(min(q[0]) - L, 1), 'noise_after': round(min(q[1]) - L, 1), 'worst_before': round(max(q[0]) - L, 1),
         'worst_after': round(max(q[1]) - L, 1), 'raw_first40': raw[0], 'raw_last40': raw[1], 'source_peak': m['source_peak_dB'], 'overloads': m['overloads'], 'rate': m['rate'], 'words': m.get('words', '')}
    o['say'] = [t for t, bad in (('starts in sound', raw[0] > -20), ('ends in sound', raw[1] > -20), ('noisy', min(o['noise_before'], o['noise_after']) > -24), ('a sound close before', o['worst_before'] > -18),
        ('a sound close after', o['worst_after'] > -18), ('overloaded', o['overloads'] > 0), ('not at the level', abs(r['loud'] - LOUD) > .5), ('very quiet recording', o['gain'] > 26), ('dull', r['above5k_pct'] < .02), ('another microphone is as loud: see the transcript', m.get('others_dB', -99) > -12)) if bad]
    if 'others_dB' in m: o['others_dB'] = m['others_dB']
    return o
def ready(i):
    """the clip as it goes into the file: at the level, faded"""
    a, b = f'{KIT}/clips/{i}.wav', f'{KIT}/done/{i}.wav'
    if not os.path.exists(b) or os.path.getmtime(b) < os.path.getmtime(a): save(b, finish(load(a)[1][0]))
def many(f, l):
    l = list(l)
    if len(l) < 3: return [f(q) for q in l]
    with ProcessPoolExecutor(min(6, os.cpu_count() or 2), initializer=_kit, initargs=(KIT,)) as p: return list(p.map(f, l))
def _kit(k): globals()['KIT'] = k

# ---------------------------------------------------------------- the words and the map, straight from the game
def words():
    t = open(GAME + '/js/lines.js', encoding='utf-8').read(); un = lambda s: re.sub(r"\\u([0-9a-fA-F]{4})|\\(.)", lambda m: chr(int(m[1], 16)) if m[1] else m[2], s)
    lit = lambda n: un(re.search(r'export const ' + n + r'=`([^`]*)`', t).group(1)).split('\n'); C = {}; O = {}; w = ''
    for l in lit('CLIPS'):
        n, *k = l.split(' ')
        if not k: C[n] = {}; w = n
        else: C[w][n] = ' '.join(k[1:])
    for l in lit('OPENS'): k, *i = l.split(' |')[0].split(' '); O[k] = i
    jobs = t[t.index('export const JOBS='):t.index('export const TALES=')]; tales = t[t.index('export const TALES='):t.index('export const CLIPS=')]
    return {'clips': C, 'opens': O, 'jobs': re.findall(r"\{id:'(\w+)',(?:act:\d+,)?k:'([^']+)'", jobs), 'tales': [(a, (float(x), float(y))) for a, x, y in re.findall(r"^ ?\[*'(\w+)','(?:[^'\\]|\\.)*',\[([-\d.]+),([-\d.]+)\]", tales, re.M)]}
def whose(G):
    """which speakers are wanted in which district, as voices.py pack() works it out"""
    I = json.load(open(GAME + '/data/t/index.json')); A = {}; who = lambda k: [i.split('.')[0] for i in G['opens'][k]]; T = dict(G['tales'])
    def add(k, l):
        for w in l:
            if w not in A.setdefault(k, []): A[k].append(w)
    for j, k in G['jobs']:
        for o in G['opens']:
            if o.split('_')[0] == j: add(k, who(o))
    for o in G['opens']:
        a, b = '_'.join(o.split('_')[:2]), o.split('_')[0]
        for k in RADIO.get(o, RADIO.get(a, RADIO.get(b, []))): add(k, who(o))
        if b == 's':
            la, lo = T[o.split('_')[1]]; X = (lo + 3.2335) * 62370; Z = -(la - 55.9385) * 110574
            for k, d in I.items():
                if abs(X - d['o'][0] - 30) <= 445 and abs(Z - d['o'][1]) <= 325: add(k, who(o))
    return A
def pack():
    G = words(); J = json.load(open(GAME + '/tools/voices.json', encoding='utf-8')); D = GAME + '/snd/voice'; M = json.load(open(D + '/map.json')); J2 = J['clips']; more = {}; bad = []; sets = {}
    for w, c in G['clips'].items():
        for n, t in c.items():
            i = f'{w}.{n}'; v = J2.get(i)
            if not v: bad.append(i + ' is in lines.js and not in voices.json'); continue
            if v['words'] != t: bad.append(i + ' has other words in voices.json')
            if v.get('file', 1) > 1: sets.setdefault((w, v['file']), []).append(int(n))
            elif w not in M['packs'] or int(n) > len(M['packs'][w]['m']) or not M['packs'][w]['m'][int(n) - 1]: bad.append(i + ' is in no mp3, and has no "file":2')
    for k, l in G['opens'].items(): bad += [f'{k} opens with {i}, which is nowhere' for i in l if i.split('.')[1] not in G['clips'].get(i.split('.')[0], {})]
    bad += [f'{w}.{n} was never cut' for (w, _), l in sets.items() for n in l if not os.path.exists(f'{KIT}/clips/{w}.{n}.wav')]
    if bad: sys.exit('not packed:\n  ' + '\n  '.join(bad))
    many(ready, [f'{w}.{n}' for (w, _), l in sets.items() for n in l]); keep = set()
    for (w, f), l in sorted(sets.items()):
        n = int(PIP * SR); x = [0.] * (n - 45) + [.6 * math.sin(2 * math.pi * 1800 * (i - 45) / SR + math.pi / 2) * (.5 - .5 * math.cos(2 * math.pi * i / 89)) for i in range(90)] + [0.] * int(.3 * SR); m = [None] * max(l)
        for k in sorted(l):
            y = load(f'{KIT}/done/{w}.{k}.wav')[1][0]; m[k - 1] = [round(len(x) / SR - .015, 3), round(len(y) / SR + .03, 3)]; x += y + [0.] * int(GAP * SR)
        q = f'{w.lower()}-{f}.m4a'; t = f'{KIT}/{q}.wav'; save(t, [v * HEAR for v in x] + [0.] * int(.1 * SR))
        run('afconvert', '-f', 'm4af', '-d', f'aac@{SR}', '-c', 1, '-b', KBPS, '-s', 2, '-q', 127, t, f'{D}/{q}'); os.remove(t); more.setdefault(w, []).append({'f': q, 'm': m}); keep.add(q)
        print(w, len(l), 'clips', round(len(x) / SR, 1), 's', round(os.path.getsize(f'{D}/{q}') / 1000, 1), 'KB', q)
    for f in os.listdir(D):
        if f.endswith('.m4a') and f not in keep: os.remove(f'{D}/{f}'); print('gone:', f)
    M.pop('more', None); at = M.pop('at'); after = M.pop('after'); M['more'] = more; new = whose(G); M['at'] = new; M['after'] = after
    if not more: del M['more']
    if new != at: print('districts changed:', {k: new.get(k) for k in {*new, *at} if new.get(k) != at.get(k)})
    json.dump(M, open(D + '/map.json', 'w'), separators=(',', ':')); print('map.json:', len(M['packs']), 'speakers, further files:', sorted(keep))
def late(x):
    """js/voice.js late(), word for word"""
    p = 0; m = .1
    for i, v in enumerate(x[:int(SR * .3)]):
        if abs(v) > m: m = abs(v); p = i
    return p / SR - PIP if p else 0
def where(a):
    """how far a clip lies from where map.json says, in milliseconds, after the pip has been found"""
    x, w, k, s, o, sh = a; y = load(f'{KIT}/done/{w}.{k}.wav')[1][0]; at = round((s[0] + .015 + o) * SR); n = 6000; e = [sum(v * v for v in y[i:i + n]) for i in range(0, max(1, len(y) - n), 1200)]; i = e.index(max(e)) * 1200
    r = y[i:i + n]; R = 960; like = lambda l, s=1: (sum(map(mul, r[::s], x[at + i + l:at + i + l + n:s])), l); l = max(like(l, 3) for l in range(-R, R + 1, 2))[1]; best = max(like(l) for l in range(l - 3, l + 4)); l = best[1]
    z = x[at + i + l:at + i + l + n]; c = best[0] / math.sqrt(sum(map(mul, r, r)) * sum(map(mul, z, z)) + 1e-12); return f'{w}.{k}', round(l / SR * 1000, 2), round(c, 3), sh
def times():
    M = json.load(open(GAME + '/snd/voice/map.json')); worst = 0; J = []
    for w, l in M.get('more', {}).items():
        for p in l:
            x = unpacked(f"{GAME}/snd/voice/{p['f']}")
            for sh in (0, 2112):# as the Mac unpacks it, and as a browser would that leaves the coder's run-up in
                y = [0.] * sh + x; o = late(y); print(p['f'], 'run-up', sh, 'samples: pip found', round(o * 1000, 2), 'ms late, height', round(max(map(abs, y[:7200])), 2)); J += [(y, w, k, s, o, sh) for k, s in enumerate(p['m'], 1) if s]
    for i, ms, c, sh in many(where, J): worst = max(worst, abs(ms)); print(' ', i, 'run-up', sh, 'lies', ms, 'ms from its place, likeness', c)
    print('worst:', worst, 'ms;', 'all within 15 ms' if worst <= 15 else 'NOT within 15 ms'); return worst <= 15

# ---------------------------------------------------------------- is this the same measure
def _old(a):
    x = a[1]; y = finish(x); return a[0], loud(x), 20 * math.log10(max(map(abs, x))), {**about(x)}, loud(y)
def prove():
    def gain(kind, f, **o): b, a = bq(kind, *f[1:], **o); z = complex(math.cos(-2 * math.pi * f[0] / SR), math.sin(-2 * math.pi * f[0] / SR)); return abs((b[0] + b[1] * z + b[2] * z * z) / (1 + a[1] * z + a[2] * z * z))
    print('loud(): a steady tone against what the two filters must give by arithmetic')
    for f, d in ((100, -20), (440, -20), (1000, -20), (3000, -30), (8000, -12)):
        A = 10 ** (d / 20); x = [A * math.sin(2 * math.pi * f * i / SR) for i in range(SR * 2)]; t = -.691 + db((A * gain('high', (f, 1500, 4)) * gain('hp', (f, 38), q=.5)) ** 2 / 2); print(f'  {f} Hz at {d} dB: {loud(x):.3f}, must be {t:.3f}')
    x = [(.3 if i % 1500 > 200 else .95) * math.sin(2 * math.pi * 317 * i / SR) for i in range(6000)]; n = 48; top = 10 ** (TOP / 20); y = limit(x, top); c = 1.; o = []; z = [0.] * n + [abs(v) for v in x] + [0.] * n
    for i in range(len(x)): c = min(min(1, top / max(max(z[i:i + 2 * n + 1]), 1e-9)), 1 - (1 - c) * math.exp(-1 / (.06 * SR))); o.append(c)
    e = [o[0]] * (n // 2) + o + [o[-1]] * (n - n // 2 - 1); w = [x[i] * sum(e[i:i + n]) / n for i in range(len(x))]
    print(f'limit(): against voices.py done sample by sample, the long way: largest difference {max(abs(p - q) for p, q in zip(w, y)):.1e}; peaks of .95 come out at {max(map(abs, y)):.4f}, must not pass {top:.4f}')
    x = [math.sin(2 * math.pi * 1000 * i / 16000) * .5 for i in range(16000)]; y = resample(x, 16000); print('resample(): 16 to 24 kHz, largest error away from the ends', f'{max(abs(y[i] - .5 * math.sin(2 * math.pi * 1000 * i / SR)) for i in range(200, len(y) - 200)):.2e}')
    M = json.load(open(GAME + '/snd/voice/map.json')); T = []; H = []
    for w, p in M['packs'].items():
        x = unpacked(f"{GAME}/snd/voice/{p['f']}"); o = late(x) + .015; H.append(max(map(abs, x[:7200])))
        T += [(f'{w}.{k}', x[int((s[0] + o) * SR):int((s[0] + o + s[1] - .03) * SR)]) for k, s in enumerate(p['m'], 1) if s]
    R = many(_old, T); q = lambda l: ' '.join(f'{v:.2f}' for v in (lambda s: (s[0], s[len(s) // 20], s[len(s) // 2], s[-len(s) // 20], s[-1]))(sorted(l)))
    print(len(R), 'clips of voices.py, unpacked from their mp3s (least, 5%, middle, 95%, most):\n  loudness by this loud():', q([r[1] for r in R]), '  they were made to', LOUD, 'and LAME takes', round(20 * math.log10(HEAR), 2), 'dB off:', round(LOUD + 20 * math.log10(HEAR), 2), '\n  highest peak, dB:', q([r[2] for r in R]), '  held at', TOP, 'before the mp3 coder')
    print('  height of the pip:', q(H), '  written at 0.6, times', HEAR, '=', .6 * HEAR)
    print('  through finish() again:', q([r[4] for r in R])); [print(f'  {k}:', q([r[3][k] for r in R])) for k in ('first40', 'last40', 'above5k_pct', 'pitch', 'secs')]; json.dump({r[0]: r[3] for r in R}, open(KIT + '/old.json', 'w'), indent=0)
    print('  furthest off:', [(r[0], round(r[1], 2)) for r in sorted(R, key=lambda r: -abs(r[1] - LOUD - 20 * math.log10(HEAR)))[:6]])

def same(ids, L):
    """clips of voices.py cut again here from the same recording: how like the ones in the mp3s are they"""
    M = json.load(open(GAME + '/snd/voice/map.json'))['packs']
    for c in L:
        if ids and c['id'] not in ids: continue
        w, k = c['id'].split('.'); p = M[w]; s = p['m'][int(k) - 1]; x = unpacked(f"{GAME}/snd/voice/{p['f']}"); o = late(x) + .015; old = x[int((s[0] + o) * SR):int((s[0] + o + s[1] - .03) * SR)]
        cut({**c, 'id': 'same-' + c['id']}); y = [v * HEAR for v in finish(load(f"{KIT}/clips/same-{c['id']}.wav")[1][0])]; n = min(len(old), len(y)) - 4800
        e = [(sum(map(mul, y[2400:2400 + n:3], old[2400 + l:2400 + l + n:3])), l) for l in range(-2000, 2001, 2)]; l = max(e)[1]; l = max((sum(map(mul, y[2400:2400 + n], old[2400 + q:2400 + q + n])), q) for q in range(l - 3, l + 4))[1]
        a, b = y[2400:2400 + n], old[2400 + l:2400 + l + n]; r = sum(map(mul, a, b)) / math.sqrt(sum(map(mul, a, a)) * sum(map(mul, b, b)))
        print(f"{c['id']}: length {len(y) / SR:.3f} and {len(old) / SR:.3f} s, likeness {r:.4f}, apart {l / SR * 1000:.2f} ms, loudness {loud(y):.2f} and {loud(old):.2f}, peak {20 * math.log10(max(map(abs, y))):.2f} and {20 * math.log10(max(map(abs, old))):.2f}", flush=True)
        for q in ('clips', 'wide'): [os.remove(f'{KIT}/{q}/{f}') for f in os.listdir(f'{KIT}/{q}') if f.startswith('same-')]
def main():
    global KIT
    if len(sys.argv) < 3: sys.exit(__doc__)
    KIT = os.path.abspath(sys.argv[1]); c, *a = sys.argv[2:]; os.makedirs(KIT, exist_ok=True)
    if c == 'fetch':
        sr, x, lead = fetch(a[0], float(a[1]), float(a[2])); o = a[3] if len(a) > 3 else KIT + '/fetched.wav'; save(o, x, sr); print(o, sr, 'Hz', round(len(x) / sr, 3), 's; second', a[1], 'is at', round(lead, 4))
    elif c in ('cut', 'add'):
        L = [q for q in json.load(open(a[0], encoding='utf-8')) if len(a) < 2 or q['id'] in a[1:]]
        if c == 'cut':
            for q in L:# one after another: the servers are other people's
                try: print('cut', cut(q), flush=True)
                except Exception as e: print('NOT cut', q['id'], e, flush=True)
        else:
            if len(a) < 2: sys.exit('add: name the clips')
            f = GAME + '/tools/voices.json'; J = json.load(open(f, encoding='utf-8'))
            for q in L:
                if re.search(r'NC|ND|SA', q.get('licence', 'ND')) or not re.search(r'public domain|CC0|CC BY', q['licence']): sys.exit(q['id'] + ': needs "licence": public domain, CC0 or CC BY (nothing NC, ND or SA)')
            for q in L: J['clips'][q['id']] = {'words': q['words'], 'piece': q.get('piece', 'the whole recording'), 'a': q['a'], 'b': q['b'], 'file': q.get('file', 2), 'src': q['src'], **{k: q[k] for k in ('licence', 'ch', 'who', 'page') if k in q}}
            open(f, 'w', encoding='utf-8', newline='\n').write(as_was(J)); print('voices.json:', [q['id'] for q in L])
    elif c == 'check':
        i = [q for q in a if q[0] != '-'] or sorted((f[:-4] for f in os.listdir(KIT + '/clips') if f.endswith('.wav')), key=lambda s: (s.split('.')[0], int(re.sub(r'\D', '', s.split('.')[-1]) or 0))); R = many(measure, i)
        if '--json' in a: print(json.dumps(R, ensure_ascii=False, indent=1)); return
        print('clip      secs  loud   peak | room before after, worst before after | first40 last40 | >5k %  pitch voiced | gain overloads | words | what to look at')
        for r in R: print(f"{r['id']:9}{r['secs']:5.2f} {r['loud']:6.2f} {r['peak']:6.2f} | {r['noise_before']:5.0f} {r['noise_after']:5.0f} {r['worst_before']:5.0f} {r['worst_after']:5.0f} | {r['raw_first40']:5.0f} {r['raw_last40']:5.0f} | {r['above5k_pct']:5.2f} {r['pitch']:5} {r['voiced']:5.2f} | {r['gain']:5.1f} {r['overloads']:3} | {r['words'][:60]} | {', '.join(r['say'])}")
    elif c == 'pack': pack()
    elif c == 'times': sys.exit(0 if times() else 1)
    elif c == 'prove': prove()
    elif c == 'same': same(a[1:], json.load(open(a[0], encoding='utf-8')))
    elif c == 'clean': shutil.rmtree(KIT + '/got', ignore_errors=True)
    else: sys.exit(__doc__)
def as_was(J):
    """voices.json as it is laid out now, so that a change shows as the lines that changed"""
    D = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    return '{"about":' + D(J['about']) + ',\n' + ',\n'.join(D(k) + ':{\n' + ',\n'.join(D(a) + ':' + D(b) for a, b in J[k].items()) + '}' for k in ('people', 'clips')) + '}\n'
if __name__ == '__main__': main()
