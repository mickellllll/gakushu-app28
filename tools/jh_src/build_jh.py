import re,json,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
def load(fn):
    out=[]
    for l in open(fn,encoding='utf-8'):
        l=l.strip()
        if not l or l.startswith('#'): continue
        out.append(l)
    return out
w1=load('jh_words1.txt'); w2=load('jh_words2.txt'); w3=load('jh_words3.txt'); idi=load('jh_idioms.txt')
# 学年をまたいだ重複（同じ語・同じ品詞）は、最初の学年だけに残す
seen=set(); W={}
for g,lst in ((1,w1),(2,w2),(3,w3)):
    keep=[]
    for l in lst:
        p=l.split('|'); assert len(p) in (3,4),l
        assert p[1] in '名動形副前接代助疑',l
        k=(p[0],p[1])
        if k in seen: print('dup removed',g,p[0],p[1]); continue
        seen.add(k); keep.append(l)
    W[g]=keep
ik=set(); idd=[]
for l in idi:
    p=l.split('|'); assert len(p)==3 and p[0] in '123',l
    if p[1] in ik: print('idiom dup removed',l); continue
    ik.add(p[1]); idd.append(l)
idi=idd
print({g:len(v) for g,v in W.items()}, 'idioms',len(idi))
def lev(a,b):
    a=a.lower(); b=b.lower(); prev=list(range(len(b)+1))
    for i,ca in enumerate(a,1):
        cur=[i]
        for j,cb in enumerate(b,1): cur.append(min(prev[j]+1,cur[j-1]+1,prev[j-1]+(ca!=cb)))
        prev=cur
    return prev[-1]
allw=[l.split('|') for g in (1,2,3) for l in W[g]]
SIM={}
for p in allw:
    w=p[0]
    for o in allw:
        if o[0].lower()==w.lower() or len(o[0])<3 or len(w)<3 or ' ' in o[0] or ' ' in w or not o[0].islower() or not w.islower() or abs(len(o[0])-len(w))>2: continue
        d=lev(o[0],w)
        if (d==1 and min(len(w),len(o[0]))>=4) or (d==2 and min(len(w),len(o[0]))>=7 and o[0][0]==w[0]) or ((o[0].startswith(w) or w.startswith(o[0])) and min(len(w),len(o[0]))>=4 and abs(len(o[0])-len(w))<=3):
            SIM[w]=[o[0],o[2]]; break
for l in open('jh_narabe.txt',encoding='utf-8'):
    l=l.rstrip('\n')
    if not l or l.startswith('#'): continue
    p=l.split('|'); assert len(p)==6,l
    ch=[c.strip() for c in p[3].split(' / ')]; assert len(ch)==len(set(ch)) and len(ch)>=3, l
for l in open('jh_bunpo.txt',encoding='utf-8'):
    l=l.rstrip('\n')
    if not l or l[0] in '#@!': continue
    p=l.split('|'); assert len(p) in (4,5),l; assert '___' in p[0],l
    w=p[3].split(','); assert p[3].startswith('@A:') or (len(w)==7 and len(set(w+[p[2]]))==8), l
js=open('jh_template.js',encoding='utf-8').read()
js=js.replace('/*W1*/',json.dumps('\n'.join(W[1]),ensure_ascii=False)).replace('/*W2*/',json.dumps('\n'.join(W[2]),ensure_ascii=False)).replace('/*W3*/',json.dumps('\n'.join(W[3]),ensure_ascii=False)).replace('/*SIM*/',json.dumps(SIM,ensure_ascii=False)).replace('/*BP*/',json.dumps(open('jh_bunpo.txt',encoding='utf-8').read(),ensure_ascii=False)).replace('/*NB*/',json.dumps(open('jh_narabe.txt',encoding='utf-8').read(),ensure_ascii=False)).replace('/*KJ*/',json.dumps([{k:v for k,v in x.items() if k in ('k','on','kun','seg','w','r','rw','ww','g','ok')} for x in json.load(open('kanji_words.json',encoding='utf-8'))],ensure_ascii=False)).replace('/*KJ2*/',json.dumps([{k:v for k,v in x.items() if k in ('k','s','w','r','d','rw','ww','g','on')} for x in json.load(open('kanji2.json',encoding='utf-8'))],ensure_ascii=False)).replace('/*GK*/',json.dumps(open('jh_goku.txt',encoding='utf-8').read(),ensure_ascii=False)).replace('/*KB*/',json.dumps(open('jh_kbunpo.txt',encoding='utf-8').read(),ensure_ascii=False)).replace('/*KT*/',json.dumps(open('jh_koten.txt',encoding='utf-8').read(),ensure_ascii=False)).replace('/*MATH*/',open('jh_math.js',encoding='utf-8').read()).replace('/*TERMS*/',open('jh_terms.js',encoding='utf-8').read()).replace('/*RCALC*/',open('jh_rikacalc.js',encoding='utf-8').read()).replace('/*RK*/',json.dumps(open('jh_rika.txt',encoding='utf-8').read(),ensure_ascii=False)).replace('/*SK*/',json.dumps(open('jh_shakai.txt',encoding='utf-8').read(),ensure_ascii=False)).replace('/*ID*/',json.dumps('\n'.join(idi),ensure_ascii=False))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','data','jh.js'),'w',encoding='utf-8').write(js)
