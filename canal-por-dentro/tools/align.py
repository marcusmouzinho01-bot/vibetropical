import json, re, difflib, unicodedata
norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii','ignore').decode())
import sys
D = sys.argv[1] if len(sys.argv) > 1 else 'audio'
W = json.load(open(f'{D}/palavras.json'))
S = open(f'{D}/roteiro.txt').read().split()
a = [norm(x['w']) for x in W]; b = [norm(x) for x in S]
sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
times = [None]*len(S)
for tag, i1, i2, j1, j2 in sm.get_opcodes():
    if tag == 'equal':
        for k in range(i2-i1): times[j1+k] = (W[i1+k]['s'], W[i1+k]['e'])
    elif tag == 'replace' and i2 > i1:
        s0, e0 = W[i1]['s'], W[i2-1]['e']; n = j2-j1
        for k in range(n): times[j1+k] = (s0+(e0-s0)*k/n, s0+(e0-s0)*(k+1)/n)
for i in range(len(S)):  # preenche buracos
    if times[i] is None:
        prev = times[i-1][1] if i else 0
        times[i] = (prev, prev+0.15)
words = [{'w': S[i], 's': times[i][0], 'e': times[i][1]} for i in range(len(S))]
chunks, cur = [], []
for wd in words:
    cur.append(wd)
    txt = ' '.join(x['w'] for x in cur)
    if re.search(r'[.,!?:…]$', wd['w']) or len(cur) >= 3 or len(txt) > 16:
        chunks.append(cur); cur = []
if cur: chunks.append(cur)
out = [{'s': c[0]['s'], 'e': c[-1]['e'], 'words': c} for c in chunks]
for i in range(len(out)-1): out[i]['e'] = max(out[i]['e'], min(out[i+1]['s'], out[i]['e']+0.4))
json.dump(out, open(f'{D}/legendas.json','w'), ensure_ascii=False)
print(len(out), 'chunks'); print(' | '.join(' '.join(w['w'] for w in c['words']) for c in out[:12]))
