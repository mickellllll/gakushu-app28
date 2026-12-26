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
print({g:len(v) for g,v in W.items()}, 'idioms',len(idi))
js=open('jh_template.js',encoding='utf-8').read()
js=js.replace('/*W1*/',json.dumps('\n'.join(W[1]),ensure_ascii=False)).replace('/*W2*/',json.dumps('\n'.join(W[2]),ensure_ascii=False)).replace('/*W3*/',json.dumps('\n'.join(W[3]),ensure_ascii=False)).replace('/*ID*/',json.dumps('\n'.join(idi),ensure_ascii=False))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','data','jh.js'),'w',encoding='utf-8').write(js)
