# g5_kanji.txt（文の中で読み書きする漢字）から、まちがいの選択肢をつけて kanji2.json を作る（2026-12-28）
# 読みのまちがい：その字の部分の読みを少しかえる（母音・濁点・のばす音・小さい「ゃゅょ」、その字のほかの読み）。書けない形は出さない。
# 書きのまちがい：その字を「同じ読みの字」「同じ部首の字」にかえた、辞書にない形だけ（例：扱う → 吸う は辞書にある語なので出さない）。
# 使い方：python3 tools/g5_src/build_g5kanji.py → node tools/data_ver.js
import sqlite3, json, re, os, random
from jamdict import Jamdict
R = random.Random(23)
j = Jamdict(); cur = sqlite3.connect(j.db_file).cursor()
def kata2hira(s): return ''.join(chr(ord(c)-0x60) if 'ァ'<=c<='ヶ' else c for c in s)
grade, freq, rad = {}, {}, {}
for cid, lit, g, f in cur.execute("select ID, literal, grade, freq from character"):
    if g: grade[lit] = int(g); freq[lit] = int(f) if f else 9999
cid2lit = {cid: lit for cid, lit in cur.execute("select ID, literal from character")}
for cid, v in cur.execute("select cid, value from radical where rad_type='classical'"):
    if cid in cid2lit: rad[cid2lit[cid]] = v
JOYO = {k for k, g in grade.items() if g <= 8}
ELEM = {k for k, g in grade.items() if g <= 6}   # 小学校で習う字を先に使い、足りないときだけ中学の字も使う
BLOCK = set("淫拷痴艶媚賭呪妖妊娠怨麻酎嫉妬勃腺娼殺死毒")
BLOCK.discard("麻"); BLOCK.discard("殺"); BLOCK.discard("毒")   # 5年の字「殺」は問題にする
on_r, kun_r = {}, {}
for lit, rt, val in cur.execute("select c.literal, r.r_type, r.value from character c join rm_group g on g.cid=c.ID join reading r on r.gid=g.ID where r.r_type in ('ja_on','ja_kun')"):
    if rt == 'ja_on': on_r.setdefault(lit, set()).add(kata2hira(val))
    else: kun_r.setdefault(lit, set()).add(kata2hira(val.replace('-', '').split('.')[0]))
idx = {}
for d in (on_r, kun_r):
    for lit, vs in d.items():
        if lit in JOYO:
            for v in vs: idx.setdefault(v, set()).add(lit)
forms = set(t for (t,) in cur.execute("select text from Kanji"))
kana_forms = {}
for idseq, text in cur.execute("select k.text, a.text from Kanji k join Kana a on a.idseq=k.idseq"): kana_forms.setdefault(idseq, set()).add(text)
DAK = str.maketrans("かきくけこさしすせそたちつてとはひふへほ", "がぎぐげござじずぜぞだぢづでどばびぶべぼ")
UND = str.maketrans("がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ", "かきくけこさしすせそたちつてとはひふへほはひふへほ")
VS = dict(zip("あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろがぎぐげござじずぜぞだでどばびぶべぼぱぴぷぺぽ",
              "ええおいうけけこきくせせそしすててとちつねねのにぬへへほひふめめもみむよよゆれれろりるげげごぎぐぜぜぞじずでじずべべぼびぶぺぺぽぴぷ"))
ROWS = ["あいうえお","かきくけこ","さしすせそ","たちつてと","なにぬねの","はひふへほ","まみむめも","らりるれろ","がぎぐげご","ざじずぜぞ","ばびぶべぼ","ぱぴぷぺぽ"]
ROWOF = {ch: r for r in ROWS for ch in r}
def kana_ok(x): return not re.search(r'[^きしちにひみりぎじぢびぴ][ゃゅょ]', x) and not x.startswith(('ゃ','ゅ','ょ','っ','ん','ー'))
def tweaks(sg, k):
    t = {sg.translate(DAK), sg.translate(UND)}
    for i, ch in enumerate(sg):
        if ch in VS: t.add(sg[:i] + VS[ch] + sg[i+1:])
        if ch in ROWOF and len(sg) <= 3:   # 短い読みは、同じ行のほかの段にもかえる（けん → かん・こん など）
            for o in ROWOF[ch]:
                if o != ch: t.add(sg[:i] + o + sg[i+1:])
        if ch in 'ゃゅょ': t.add(sg[:i] + {'ゃ':'ょ','ゅ':'ょ','ょ':'ゅ'}[ch] + sg[i+1:]); t.add(sg[:i] + sg[i+1:])
    if sg.endswith('ん') and len(sg) >= 2: t |= {sg[:-1] + 'い', sg[:-1] + 'う'}
    if sg.endswith('う'): t.add(sg[:-1])
    elif sg[-1] in 'おこそとのほもよろごぞどぼぽょゅ': t.add(sg + 'う')
    if sg.endswith('っ'): t |= {sg[:-1] + e for e in 'くきつち'}
    t |= on_r.get(k, set())   # 訓読みは辞書に常用漢字表にない読みが多いので使わない
    t.discard(sg); t.discard('')
    return {x for x in t if kana_ok(x)}
def split_word(w, rd):
    # 語を漢字の部分とかなの部分に分け、読みと対応させる（例：繰り返す／くりかえす → [繰:く][り][返:かえ][す]）
    parts = re.findall(r'[一-龥々]+|[^一-龥々]+', w)
    pat = ''.join('(.+?)' if re.match(r'[一-龥々]', p) else '(' + re.escape(p) + ')' for p in parts)
    m = re.fullmatch(pat, rd)
    return list(zip(parts, m.groups())) if m else None
def hk(s): return ''.join(chr(ord(c)+0x60) if 'ぁ'<=c<='ゖ' else c for c in s)
out = []
src = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'g5_kanji.txt')
for line in open(src, encoding='utf-8'):
    line = line.strip()
    if not line or line.startswith('#'): continue
    k, sent, rd_b = line.split('|')
    w = re.search(r'【(.+?)】', sent).group(1)
    m = re.fullmatch(r'([^\[]*)\[([^\]]+)\](.*)', rd_b)
    pre, tg, post = m.groups(); rd = pre + tg + post
    assert k in w and k not in BLOCK, line
    sp = split_word(w, rd); assert sp, ('読みと語が合わない', line)
    disp = ''.join(hk(r) if re.match(r'[一-龥々]', p) else p for p, r in sp)   # 書きの問題で出すカタカナ（送りがなはひらがな）
    rw = [pre + t + post for t in tweaks(tg, k)]
    rw = [x for x in rw if x != rd and len(x) >= max(1, len(rd) - 1) and re.fullmatch(r'[ぁ-ゖー]+', x)]
    if len(set(rw)) < 7:   # 足りないときは2か所かえる
        more = set()
        for t in tweaks(tg, k):
            for t2 in tweaks(t, k): more.add(pre + t2 + post)
        rw += [x for x in more if x != rd and kana_ok(x) and len(x) >= max(1, len(rd) - 1)]
    okr = set(t for (t,) in cur.execute("select a.text from Kanji k join Kana a on a.idseq=k.idseq where k.text=?", (w,)))   # 辞書にある、その語のほかの読み方は出さない（正解が2つにならないように）
    rw = [x for x in rw if x not in okr]
    rw = sorted(set(rw)); R.shuffle(rw)
    rw = sorted(rw, key=lambda s2: 0 if abs(len(s2) - len(rd)) <= 1 else 1)[:12]
    pool = []
    for alt in (idx.get(tg, set()) | idx.get(tg.rstrip('っ'), set())):
        pool.append((0, freq.get(alt, 9999), alt))
    for alt in JOYO:
        if rad.get(alt) == rad.get(k) and alt != k: pool.append((1, freq.get(alt, 9999), alt))
    for r_ in on_r.get(k, set()):   # 足りないときのために、その字の音読みと同じ音読みの字も入れる
        for alt in idx.get(r_, set()): pool.append((2, freq.get(alt, 9999), alt))
    for r_, alts in idx.items():   # それでも足りないときのために、読みのはじめの音が同じ字も入れる（5年用に追加）
        if r_[:1] == tg[:1]:
            for alt in alts:
                if alt in ELEM: pool.append((3, freq.get(alt, 9999), alt))
    ww = []
    for _, _, alt in sorted(pool, key=lambda t: (0 if t[2] in ELEM else 1, t[0], t[1])):
        if alt == k or alt in BLOCK: continue
        nw = w.replace(k, alt, 1)
        if nw in ww: continue
        if len(w) > 1 and nw in forms: continue   # 1字の語は、どの字も辞書にあるので、この確かめはしない
        ww.append(nw)
    if len(rw) < 7 or len(ww) < 7:
        print('選択肢が足りない：', line, len(rw), len(ww)); continue
    out.append({ 'k': k, 's': sent, 'w': w, 'r': rd, 'd': disp, 'rw': rw, 'ww': ww[:12], 'freq': freq.get(k, 9999),
                 'on': sorted(on_r.get(k, set())), 'kun': sorted(kun_r.get(k, set())) })
n = len(out)
for i, x in enumerate(out): x['g'] = 1 + (i*8)//n   # 配当表の順に8つの単元に分ける
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'g5_kanji.json'), 'w'), ensure_ascii=False, indent=0)
print(n, '語')
for x in out: print(x['g'], x['k'], x['w'], x['r'], '|', ' '.join(x['rw'][:7]), '|', ' '.join(x['ww'][:7]))

# ---- data/g5.js の /*G5KANJI*/ ～ /*G5KANJI_END*/ の間に、問題データを書きこむ（2026-12-31） ----
g5 = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'g5.js')
src_js = open(g5, encoding='utf-8').read()
a = src_js.index('/*G5KANJI*/'); b = src_js.index('/*G5KANJI_END*/')
mini = [{k2: x[k2] for k2 in ('k', 's', 'w', 'r', 'd', 'rw', 'ww', 'g')} for x in out]
for x in mini: x['rw'] = x['rw'][:7]; x['ww'] = x['ww'][:7]
blk = '/*G5KANJI*/\nvar G5KJ = ' + json.dumps(mini, ensure_ascii=False) + ';\n'
open(g5, 'w', encoding='utf-8').write(src_js[:a] + blk + src_js[b:])
print('data/g5.js に書きこみました')
