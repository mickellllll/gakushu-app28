# 単語コースに発音記号（pr）とアクセントの位置（ac）をつける（2026-12-28）
# 使い方：pip install cmudict（初回だけ）→ python3 tools/eitango_pron.py
#   pr … 日本の辞書・教科書と同じ書き方の発音記号（アメリカ英語）。強く読む母音に「´」、2番目に強い母音に「`」
#   ac … つづりの中で、強く読む音節の母音字の位置 [はじめ, おわり]（文字の番号。色をつける）。決められない語はつけない
# もとのデータ：CMU Pronouncing Dictionary（cmudict）。読み方が2つ以上ある語は、品詞と日本の学習辞典に合わせて PICK・FIX で選ぶ。
# 何度実行しても同じ結果になる（pr・ac をいったん消してから付け直す）。
import re, os, unicodedata
import cmudict
D = cmudict.dict()
# 読み方の番号を選ぶ（0 が辞書の1番目）
PICK = {'live':1,'read':1,'use':1,'close':1,'lead':1,'wind':1,'subject':1,'impact':1,'detail':1,'decade':1,'perfect':1,
        'survey':1,'sometimes':1,'narrow':1,'enjoy':1,'accept':1,'advice':1,'receive':1,'reduce':1,'prefer':1,'refuse':2,
        'practice':1,'notice':1,'graduate':3,'audience':1,'cause':1,'every':1}
# 辞書の読みを、日本の学習辞典の読みに直す
FIX = {'admire':'AH0 D M AY1 R','replace':'R IH0 P L EY1 S','require':'R IH0 K W AY1 ER0','actually':'AE1 K CH UW0 AH0 L IY0',
       'probably':'P R AA1 B AH0 B L IY0','always':'AO1 L W EY0 Z','weekend':'W IY1 K EH2 N D','anywhere':'EH1 N IY0 W EH2 R',
       'everywhere':'EH1 V R IY0 W EH2 R','character':'K AE1 R AH0 K T ER0','charity':'CH AE1 R AH0 T IY0','marry':'M AE1 R IY0',
       'area':'EH1 R IY0 AH0','various':'V EH1 R IY0 AH0 S','personal':'P ER1 S AH0 N AH0 L','personality':'P ER2 S AH0 N AE1 L AH0 T IY0',
       'even':'IY1 V AH0 N','especially':'IH0 S P EH1 SH AH0 L IY0','usually':'Y UW1 ZH UW0 AH0 L IY0','hospital':'HH AA1 S P IH0 T AH0 L',
       'export':'IH0 K S P AO1 R T','however':'HH AW0 EH1 V ER0','although':'AO0 L DH OW1','ancestor':'AE1 N S EH0 S T ER0',
       'perfect':'P ER1 F IH0 K T','schedule':'S K EH1 JH UW0 L',
       'combine':'K AH0 M B AY1 N','unite':'Y UW0 N AY1 T','regret':'R IH0 G R EH1 T','debate':'D IH0 B EY1 T','document':'D AA1 K Y AH0 M AH0 N T','process':'P R AA1 S EH0 S',
       'actual':'AE1 K CH UW0 AH0 L','unusual':'AH0 N Y UW1 ZH UW0 AH0 L','directly':'D IH0 R EH1 K T L IY0','direction':'D IH0 R EH1 K SH AH0 N',
       'estimate':'EH1 S T AH0 M EY2 T','conduct':'K AH0 N D AH1 K T','enable':'IH0 N EY1 B AH0 L','ensure':'IH0 N SH UH1 R','preserve':'P R IH0 Z ER1 V',
       'aspect':'AE1 S P EH0 K T','vehicle':'V IY1 IH0 K AH0 L',
       'genuine':'JH EH1 N Y UW0 IH0 N','eventually':'IH0 V EH1 N CH UW0 AH0 L IY0','apparently':'AH0 P AE1 R AH0 N T L IY0',
       'convert':'K AH0 N V ER1 T','recall':'R IH0 K AO1 L','guarantee':'G AE2 R AH0 N T IY1','determine':'D IH0 T ER1 M IH0 N','neglect':'N IH0 G L EH1 K T',
       'access':'AE1 K S EH0 S','contact':'K AA1 N T AE0 K T','analysis':'AH0 N AE1 L AH0 S IH0 S','employee':'IH0 M P L OY2 IY1',
       'engineer':'EH2 N JH AH0 N IH1 R','individual':'IH2 N D AH0 V IH1 JH UW0 AH0 L','existence':'IH0 G Z IH1 S T AH0 N S',
       'casual':'K AE1 ZH UW0 AH0 L','ideal':'AY0 D IY1 AH0 L',
       'overseas':'OW2 V ER0 S IY1 Z','concrete':'K AA1 N K R IY0 T','raw':'R AO1','voluntary':'V AA1 L AH0 N T EH2 R IY0',
       'tear':'T EH1 R','protest':'P R AH0 T EH1 S T','associate':'AH0 S OW1 SH IY0 EY2 T','ruin':'R UW1 IH0 N',
       'comparison':'K AH0 M P AE1 R AH0 S AH0 N','era':'IH1 R AH0','intention':'IH0 N T EH1 N SH AH0 N',
       'reduction':'R IH0 D AH1 K SH AH0 N','emphasis':'EH1 M F AH0 S IH0 S','discipline':'D IH1 S AH0 P L IH0 N',
       'overlook':'OW2 V ER0 L UH1 K','engage':'IH0 N G EY1 JH','embrace':'IH0 M B R EY1 S',
       'address':'AE1 D R EH0 S','president':'P R EH1 Z AH0 D AH0 N T','magazine':'M AE1 G AH0 Z IY2 N',
       'immediate':'IH0 M IY1 D IY0 AH0 T','immediately':'IH0 M IY1 D IY0 AH0 T L IY0',
       'mankind':'M AE2 N K AY1 N D','marriage':'M AE1 R IH0 JH','similarity':'S IH2 M AH0 L AE1 R AH0 T IY0','apparent':'AH0 P AE1 R AH0 N T','awkward':'AO1 K W ER0 D'}
NOIR = {'spirit'}   # i＋r＋母音でも「iə」にしない語
AC = {'cooperate':[2,3],'persuade':[5,6],'suitable':[1,2],'theory':[2,3],'moreover':[4,5],'colleague':[1,2],'laboratory':[1,2],'cooperation':[6,7],'enthusiasm':[4,5],'guidance':[2,3],'mechanism':[1,2],'criticism':[2,3],'reinforce':[5,6],'recipe':[1,2]}   # つづりの色の位置を手で決める語
EHR = {'area','various'}   # e＋r＋母音を「eər」と書く語（very などは「er」のまま）
V = {'AA':'ɑ','AE':'æ','AH':'ʌ','AO':'ɔː','AW':'au','AY':'ai','EH':'e','ER':'əːr','EY':'ei','IH':'i','IY':'iː','OW':'ou','OY':'ɔi','UH':'u','UW':'uː'}
C = {'B':'b','CH':'tʃ','D':'d','DH':'ð','F':'f','G':'g','HH':'h','JH':'dʒ','K':'k','L':'l','M':'m','N':'n','NG':'ŋ','P':'p','R':'r',
     'S':'s','SH':'ʃ','T':'t','TH':'θ','V':'v','W':'w','Y':'j','Z':'z','ZH':'ʒ'}
ACC = {'1':'\u0301','2':'\u0300'}
WORD = ['']
def ipa(ph):
    out = []; i = 0; n = len(ph)
    while i < n:
        p = ph[i]; base = re.sub(r'\d', '', p); st = p[-1] if p[-1].isdigit() else None
        nxt = re.sub(r'\d', '', ph[i+1]) if i+1 < n else None
        rr = nxt == 'R' and (i+2 >= n or not ph[i+2][-1].isdigit())   # 母音＋r（後ろに母音が続かない）
        if st is None:
            out.append(C[base]); i += 1; continue
        nv_ = next((q for q in ph[i+1:] if q[-1].isdigit()), '')
        if st == '2' and base in ('IH','IY') and ((base == 'IY' and i == n-1) or nv_.endswith('1')): st = '0'   # in-・de- など強い音節の直前の弱い音節、語末の -y には「`」をつけない
        rv = nxt == 'R' and i+2 < n and ph[i+2][-1].isdigit()   # 母音＋r＋母音（serious など）
        if base == 'AH': v = 'ʌ' if st in '12' else 'ə'
        elif base == 'ER': v = 'əːr' if st in '12' else 'ər'
        elif base == 'IY' and st == '0': v = 'i'
        elif base == 'UW' and st == '0': v = 'u' if (nxt and ph[i+1][-1].isdigit()) else 'uː'
        else: v = V[base]
        if rr and base in ('IH','IY','EH','UH','UW','AA','AO','AY','AW'):
            v = {'IH':'iər','IY':'iər','EH':'eər','UH':'uər','UW':'uər','AA':'ɑːr','AO':'ɔːr','AY':'aiər','AW':'auər'}[base]; i += 1
        elif rv and WORD[0] not in NOIR and (base in ('IH','UH') or (base == 'EH' and WORD[0] in EHR)):
            v = {'IH':'iə','UH':'uə','EH':'eə'}[base]
        if st in ACC: v = v[0] + ACC[st] + v[1:]
        out.append(v); i += 1
    t = ''.join(out)
    pre = t.split('\u0301')[0]
    if pre.count('\u0300') > 1:
        k = pre.rfind('\u0300'); t = pre[:k].replace('\u0300', '') + t[k:]
    return unicodedata.normalize('NFC', t)
SPLIT = ('ia','io','ie','ea','eo','ua','ue','ui','uo','iu','eu','iou','oe')
def stressed_group(word, ph):
    vs = [p for j, p in enumerate(ph) if p[-1].isdigit() and not (p == 'ER0' and j > 0 and ph[j-1][:2] in ('AY','AW'))]   # fire・hour の er は数えない
    k = next((j for j, p in enumerate(vs) if p.endswith('1')), None)
    if k is None: return None
    w = word.lower(); nv = len(vs)
    groups = [(m.start(), m.end()) for m in re.finditer(r'(?<!q)[aeiou]+|(?<=q)u[aeiou]+|(?<=[^aeiou])y(?![aeiou])', w)]
    groups = [(g[0] + 1, g[1]) if w[g[0]] == 'u' and g[0] > 0 and w[g[0]-1] == 'q' else g for g in groups]
    groups = [g for g in groups if g[1] > g[0]]
    # 語末の e は、子音＋le のときだけ音節にする（simple・people）
    if groups and groups[-1] == (len(w)-1, len(w)) and w.endswith('e') and not re.search(r'[^aeiou]le$', w): groups = groups[:-1]
    cands = [groups]
    if re.search(r'[^aeiou]e[ds]$', w) and not re.search(r'[td]ed$', w): cands.append([g for g in groups if g[0] != len(w)-2])
    def splits(G):
        out = []
        for j, g in enumerate(G):
            if w[g[0]:g[1]] in SPLIT: out.append(G[:j] + [(g[0], g[0]+1), (g[0]+1, g[1])] + G[j+1:])
            elif w[g[0]:g[1]].endswith('iou'): out.append(G[:j] + [(g[0], g[1]-2), (g[1]-2, g[1])] + G[j+1:])
        return out
    def drops(G):   # 発音しない e（something・carefully・interesting など）。母音＋子音1つ＋e（complete の te）を先に試す
        js = [j for j, g in enumerate(G) if j > 0 and g[1]-g[0] == 1 and w[g[0]] == 'e']
        js.sort(key=lambda j: 0 if re.match(r'[aeiouy][^aeiouy]e', w[max(0, G[j][0]-2):G[j][0]+1]) else 1)
        return [G[:j] + G[j+1:] for j in js]
    seen = []
    for G in cands:
        todo = [G]
        for depth in range(3):
            nxt = []
            for H in todo:
                if len(H) == nv: return list(H[k])
                nxt += splits(H) if len(H) < nv else drops(H)
            todo = nxt
    return None
def pron(word):
    w = word.lower()
    if w not in D: return None, None
    ph = FIX[w].split() if w in FIX else D[w][PICK.get(w, 0)]
    WORD[0] = w
    return ipa(ph), (AC[w] if w in AC else stressed_group(word, ph))
if __name__ == '__main__':
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'eitango', 'data_words.js')
    s = open(p, encoding='utf-8').read()
    s = re.sub(r' pr:"[^"]*",( ac:\[\d+,\d+\],)?', '', s)
    stat = {'n':0,'pr':0,'ac':0}; noac = []
    def rep(m):
        en = m.group(1); stat['n'] += 1
        pr, ac = pron(en)
        if not pr: return m.group(0)
        stat['pr'] += 1
        add = ' pr:"' + pr + '",' + (' ac:[' + str(ac[0]) + ',' + str(ac[1]) + '],' if ac else '')
        if ac: stat['ac'] += 1
        else: noac.append(en)
        return m.group(0) + add
    s = re.sub(r'\{ en:"([^"]+)", pos:"[^"]+",', rep, s)
    open(p, 'w', encoding='utf-8').write(s)
    print('単語', stat['n'], '発音記号', stat['pr'], 'アクセント位置', stat['ac'])
    print('位置を決められなかった語：', ' '.join(noac))
