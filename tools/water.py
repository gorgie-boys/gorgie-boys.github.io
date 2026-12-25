#!/usr/bin/env python3
"""water.py: how high the water lies, for the whole city at once -> data/water.json (read by js/tile.js, drawn by js/water.js).

  python3 tools/water.py [folder to work in]

The survey's ground is wider than the rivers, so water laid on it climbs over bridges and banks. Here every two-metre square with water on it gets
a level: the canal, docks and lochs one height each, rivers and burns level across and falling all the way down.
  water_cells.mjs   one district: its squares of water, with the ground under them
  water_solve.mjs   the city: which squares hang together, which way they run, how high they lie
  water_pack.mjs    one district: the corners of its water, packed; and the check (how far from level across, before and after)
  water_span.mjs    one district: where a street or a path crosses a river, the two rows of corners that face each other (js/water.js builds the bridge)
Run it again whenever a district's water, height grid or streets change: a district whose corners no longer agree is drawn the old way.
The four run in a plain JavaScript shell (JSC below, or node with read, print and arguments given to it), about three minutes in all."""
import array, gzip, json, os, shutil, struct, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); DATA = os.path.join(ROOT, 'data')
JSC = os.environ.get('JSC', '/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc')
W = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix='water'); P = lambda *a: os.path.join(W, *a)
for d in ('tmp', 'cells', 'lev'): os.makedirs(P(d), exist_ok=True)
for f in ('streetdata', 'deck', 'byhand', 'water'): shutil.copy(os.path.join(ROOT, 'js', f + '.js'), P(f + '.js'))
shutil.copy(os.path.join(HERE, 'water_tile.mjs'), P('tile.js'))
for f in ('cells', 'solve', 'pack', 'span'): shutil.copy(os.path.join(HERE, 'water_%s.mjs' % f), P(f + '.js'))
def js(f, *a): return subprocess.run([JSC, '-m', f, '--', *a], cwd=W, check=True, capture_output=True, text=True).stdout
def unpack(k):
    open(P('tmp', 'J.json'), 'wb').write(gzip.open(os.path.join(DATA, 't', k + '.json.gz')).read())
    s = os.path.join(DATA, 'st', k + '.gz'); open(P('tmp', 'st.json'), 'wb').write(gzip.open(s).read() if os.path.exists(s) else b'null')
def lines():
    """the lines of canal, river and burn, out of the atlas"""
    b = gzip.open(os.path.join(DATA, 'atlas.gz')).read(); n = struct.unpack('<I', b[:4])[0]; p = 4 + n; o = {}
    for k, t, c in json.loads(b[4:4 + n]):
        a = array.array('B' if 'u1' in t else 'h' if 'i2' in t else 'i'); a.frombytes(b[p:p + c * a.itemsize]); o[k] = a; p += c * a.itemsize; p += (4 - p % 4) % 4
    m = json.loads(bytes(o['meta'])); q = m['q']; out = []; k = 0
    for i in range(len(o['wl'])):
        x = z = 0; l = []
        for _ in range(o['wl'][i]): x += o['wp'][k]; z += o['wp'][k + 1]; k += 2; l += [x / q, z / q]
        out.append([o['wc'][i], m['names'][o['wn'][i]] if o['wn'][i] >= 0 else '', l])
    return out
keys = list(json.load(open(os.path.join(DATA, 't', 'index.json'))))
json.dump(keys, open(P('keys.json'), 'w')); json.dump(lines(), open(P('ww.json'), 'w'))
for k in keys: unpack(k); open(P('cells', k + '.json'), 'w').write(js('cells.js', k))
wet = []
for l in js('solve.js').splitlines():
    if l.startswith('@@'): k = json.loads(l[2:])['k']; wet.append(k); open(P('lev', k + '.json'), 'w').write(l[2:])
out, proof = {}, []
for k in keys:
    if k not in wet: continue
    unpack(k)
    for l in js('pack.js', k).splitlines():
        if l.startswith('@@'): a, b = json.loads(l[2:]); out[a] = b
        elif l.startswith('##'): proof.append(json.loads(l[2:]))
    if k in out:
        json.dump(out[k], open(P('tmp', 'w.json'), 'w'))
        for l in js('span.js', k).splitlines():
            if l.startswith('@@') and json.loads(l[2:])[1]: out[k] = [*out[k][:2], out[k][2] if len(out[k]) > 2 else [], json.loads(l[2:])[1]]
json.dump(out, open(os.path.join(DATA, 'water.json'), 'w'), separators=(',', ':'))
print(len(out), 'districts with water,', sum(r['n'] for r in proof), 'widths measured, 15 cm or more from level:', sum(r['bad'] for r in proof))
for r in sorted(proof, key=lambda r: -r['a'][0])[:12]: print('  %-14s before %.2f m, now %.2f m' % (r['k'], r['b'][0], r['a'][0]), r['wa'][0][3])
