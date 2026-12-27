# 中学で習う漢字（常用漢字のうち小学校で習わない字）を1字ずつ取り上げ、その字を使ったよく使う熟語を辞書（JMdict・KANJIDIC、jamdict）から選ぶ。
# 出力：kanji_words.json（語・読み・目安の学年・読みのまちがい候補・書きのまちがい候補）
import sqlite3, json, re, itertools, os, random
from jamdict import Jamdict
random.seed(7)
j = Jamdict(); con = sqlite3.connect(j.db_file); cur = con.cursor()
def kata2hira(s): return ''.join(chr(ord(c)-0x60) if 'ァ'<=c<='ヶ' else c for c in s)
def hira2kata(s): return ''.join(chr(ord(c)+0x60) if 'ぁ'<=c<='ゖ' else c for c in s)
grade = {}; freq = {}
for lit, g, f in cur.execute("select literal, grade, freq from character"):
    if g: grade[lit] = int(g); freq[lit] = int(f) if f else 9999
# 2020年度から小学校で習う都道府県の漢字（KANJIDIC では中学あつかいのことがある）
PREF = set("茨媛岡潟岐熊香佐埼崎滋鹿縄井沖栃奈梨阪阜")
JOYO = {k for k,g in grade.items() if g<=8}
ELEM = {k for k,g in grade.items() if g<=6} | PREF
JH = sorted([k for k in JOYO if k not in ELEM])
BLOCK_K = set("淫拷痴艶媚賭呪妖妊娠怨麻酎嫉妬勃腺娼")
BLOCK_W = set("殺死酒賭薬毒")
# 学校で使う教材として選ばない語（大人向け・不快・ニュース専門の語など）。その字は別の語でためす
BLOCK_WORDS = set("""女郎 生殖器 勃起 枕絵 醜女 乞食 売国奴 絞首刑 贈収賄 覚醒剤 前立腺 泌尿器 畜生 歓楽街 花柳界 泥酔 狙撃 虐待 求刑 拘留 黙秘 肝硬変 腫瘍 梗塞 脳梗塞 脳挫傷 早慶戦 帝京 最恵国 借款 簿外 公債 続伸 暴騰 監査役 一審 告訴 控訴 小銃 捕虜 焦土 玉砕 准将 提督 競艇 失跡 病患 痩身 種痘 納采 女婿 嫡子 詔書 法曹 斎場 喪主 一周忌 逝去 供託 供与 抵当権 登載 公邸 学閥 勧業 宗旨 懇請 漁獲 紡織 薫蒸 糾合 喝破 一介 女房 疾病 出征 窃盗 強盗 吸血鬼 地獄 亡霊 爆弾 修羅場 坊主 胎児 血痕 手錠 囚人 擬装 合繊 乾期 凸版 王侯 公爵 月賦 処方箋 椎間板 血栓 皮膚病 口内炎 糖尿病 依存症 恐怖症 鎮痛剤 洗浄剤 溶剤 除菌 執行 撤回 小幅 物販 邦人 舞楽 幕僚 葬送 初陣 素描 巨視的 主翼 強肩 稼業 巡業 壮行 主賓 悪弊 妃殿下 造幣局 俸給 醸成 汁気 戯画 叙情 激甚 法廷 剰余金 胆石 烈震 覆土 隔週 随行 潜行 拷問 克己 偏狭 繁忙 煩忙 詳報 一睡 側溝 夕霧 小粋 嘱望 暁星 侍従 重篤 拙速 汎用 雪渓 小唄 石棺 錬金術 蛮行 浄瑠璃 捻子 到頭 算盤 寝相 名誉職 金剛 碁会所 和尚 卸問屋 弱冠 憶病 帝京 法被 沢山 雄花 金融 金融庁 狙撃兵 公社債 上伸 密葬 拘置所 国慶節 七回忌 天然痘 割賦 約款 喪章 醜聞 獄中 暴虐 被告人 沢地 地唄 拙守 篤志家 法曹界 病弊 稼働率 三冠馬 黙示 結託 脳血栓 厄年 侍女 別邸 依拠 刑法 陣頭 上旬 巡行 錠剤""".split())
# 字ごとの読み（音読みはひらがなに、訓読みは送りがなをのぞく）
readings = {}
for lit, rtype, val in cur.execute("select c.literal, r.r_type, r.value from character c join rm_group g on g.cid=c.ID join reading r on r.gid=g.ID where r.r_type in ('ja_on','ja_kun')"):
    v = val.replace('-', '')
    v = kata2hira(v.split('.')[0]) if rtype=='ja_kun' else kata2hira(v)
    if v: readings.setdefault(lit, set()).add(v)
KUNROWS = {}
for lit, rtype, val in cur.execute("select c.literal, r.r_type, r.value from character c join rm_group g on g.cid=c.ID join reading r on r.gid=g.ID where r.r_type='ja_kun'"):
    KUNROWS.setdefault(lit, []).append((lit, rtype, val))
on_readings = {}
on_index = {}; on_index2 = {}
for lit, rtype, val in cur.execute("select c.literal, r.r_type, r.value from character c join rm_group g on g.cid=c.ID join reading r on r.gid=g.ID where r.r_type='ja_on' order by r.rowid"):
    lst = on_readings.setdefault(lit, [])
    v = kata2hira(val)
    if v in lst: continue
    lst.append(v)
    if lit in JOYO:
        if len(lst) == 1: on_index.setdefault(v, set()).add(lit)
        if len(lst) <= 2: on_index2.setdefault(v, set()).add(lit)
# 語の一覧（漢字表記・読み・頻度）
forms = {}   # 漢字表記 -> 読みの集合
best = {}    # 漢字表記 -> (頻度順位, 主な読み)
rows = cur.execute("""select k.ID, k.idseq, k.text from Kanji k""").fetchall()
pri = {}
for kid, t in cur.execute("select kid, text from KJP"): pri.setdefault(kid, []).append(t)
kana_by_seq = {}
for idseq, text in cur.execute("select idseq, text from Kana"): kana_by_seq.setdefault(idseq, []).append(text)
def rank(ps):
    if not ps: return None
    if 'ichi1' not in ps and 'spec1' not in ps: return 100 + (rank2(ps) or 99)
    return rank2(ps)
def rank2(ps):
    nf = [int(p[2:]) for p in ps if p.startswith('nf')]
    if nf: return min(nf)
    if any(p in ('ichi1','news1','spec1') for p in ps): return 30
    if any(p in ('ichi2','news2','spec2') for p in ps): return 60
    return None
for kid, idseq, text in rows:
    ks = kana_by_seq.get(idseq, [])
    forms.setdefault(text, set()).update(ks)
    r = rank(pri.get(kid))
    if r is None or not ks: continue
    if text not in best or r < best[text][0]: best[text] = (r, ks[0])
def ok_word(w):
    return w not in BLOCK_WORDS and 2 <= len(w) <= 3 and all(c in JOYO for c in w) and not (set(w) & BLOCK_W) and not (set(w) & BLOCK_K)
# 読みを字ごとに分ける（促音・連濁もためす）
DAK = str.maketrans("かきくけこさしすせそたちつてとはひふへほ", "がぎぐげござじずぜぞだぢづでどばびぶべぼ")
HAN = str.maketrans("はひふへほ", "ぱぴぷぺぽ")
def variants(r, first):
    vs = {r}
    if not first: vs |= {r.translate(DAK), r.translate(HAN)} if r else set()
    vs = {v[:1].translate(DAK) + v[1:] if not first else v for v in vs} | vs
    out = set(vs)
    for v in vs:
        if len(v) >= 2 and v[-1] in 'くきつち': out.add(v[:-1] + 'っ')
    return out
def segment(w, reading):
    opts = [sorted(set().union(*[variants(r, i==0) for r in readings.get(c, set())]) if readings.get(c) else set()) for i,c in enumerate(w)]
    def rec(i, rest):
        if i == len(w): return [] if rest=='' else None
        for o in opts[i]:
            if o and rest.startswith(o):
                r = rec(i+1, rest[len(o):])
                if r is not None: return [o] + r
        return None
    return rec(0, reading)
words = []
used = set()
for k in sorted(JH, key=lambda c: freq.get(c, 9999)):
    if k in BLOCK_K: continue
    cands = [(best[w][0]>=100, len(w), sum(1 for c in w if c not in ELEM), best[w][0], w) for w in best if k in w and ok_word(w)]
    cands.sort()
    for _, _, _, _, w in cands:
        if w in used: continue
        rd = best[w][1]
        if not re.fullmatch(r'[ぁ-ゖー]+', rd): continue
        seg = segment(w, rd)
        if not seg: continue
        alts = {kata2hira(x) for x in forms.get(w, set())}
        # 読みのまちがい候補：正しい読みを字ごとに少しずつかえる（濁点・のばす音・小さい「っ」・その字のほかの音読み）
        def tweaks(sg, c, is_kun):
            t = set()
            t.add(sg.translate(DAK)); t.add(sg.translate(str.maketrans("がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ","かきくけこさしすせそたちつてとはひふへほはひふへほ")))
            if sg.endswith('う'): t.add(sg[:-1])
            elif sg[-1] in 'おこそとのほもよろごぞどぼぽょ' or sg[-1] in 'ゅ': t.add(sg+'う')
            if sg.endswith('っ'): t |= {sg[:-1]+e for e in 'くきつち'}
            elif sg[-1:] in ('く','つ','き','ち') and len(sg)>=2: t.add(sg[:-1]+'っ')
            for r in on_readings.get(c, ()):
                t.add(r)
            if is_kun:
                for r in readings.get(c, ()): t.add(r)
            t.discard(sg); t.discard('')
            return t
        is_kun = [seg[i] not in {x for x in on_readings.get(c, ())} | set().union(*[variants(x, i==0) for x in on_readings.get(c, ())] or [set()]) for i,c in enumerate(w)]
        per = [sorted(tweaks(seg[i], c, is_kun[i])) for i,c in enumerate(w)]
        combos = set()
        for i in range(len(w)):
            for t in per[i]: combos.add(''.join(seg[:i] + [t] + seg[i+1:]))
        for i in range(len(w)):
            for i2 in range(i+1, len(w)):
                for t in per[i]:
                    for t2 in per[i2]: combos.add(''.join(seg[:i] + [t] + seg[i+1:i2] + [t2] + seg[i2+1:]))
        combos = [c2 for c2 in combos if c2 not in alts and c2 != rd and 2 <= len(c2) and not c2.endswith('っ') and 'ぢ' not in c2 and 'づ' not in c2 and not re.search(r'(.)っ[あいうえおなにぬねのまみむめもやゆよらりるれろわん]', c2)]
        random.shuffle(combos)
        combos = sorted(combos, key=lambda s2: (0 if sum(1 for a,b in zip(s2, rd) if a!=b) + abs(len(s2)-len(rd)) <= 2 else 1))
        rd_wrong = combos[:12]
        # 書きのまちがい候補：同じ読みの別の字に1字だけかえる（辞書にない形だけ）
        wr = []
        for i,c in enumerate(w):
            sg = seg[i]
            base = sg.rstrip('っ')
            pool = set()
            for key in {sg, base, base+'く', base+'つ', base+'き', base+'ち'}:
                pool |= on_index.get(key, set())
            if len(pool) < 8:
                for key in {sg, base, base+'く', base+'つ', base+'き', base+'ち'}:
                    pool |= on_index2.get(key, set())
            for alt in sorted(pool, key=lambda x: freq.get(x, 9999)):
                if alt == c: continue
                nw = w[:i] + alt + w[i+1:]
                if nw in forms: continue
                wr.append((0 if c==k else 1, freq.get(alt, 9999), nw))
        wr = [x[2] for x in sorted(wr)]
        if len(rd_wrong) < 7 or len(wr) < 7: continue
        used.add(w)
        kun = sorted({kata2hira(v.replace('-','')).replace('.', '（') + ('）' if '.' in v else '') for (lit2, rt, v) in KUNROWS.get(k, [])})
        words.append({ 'k': k, 'on': [hira2kata(x) for x in on_readings.get(k, [])][:3], 'kun': kun[:3], 'seg': seg, 'w': w, 'r': rd, 'alts': sorted(alts), 'rw': rd_wrong, 'ww': wr[:12], 'freq': freq.get(k, 9999) })
        break
print(len(JH), 'jh kanji;', len(words), 'words（第1段）')
n = len(words)
for i, x in enumerate(words): x['g'] = 1 + (i*3)//n
# ---- 第2段（2026-12-28）：第1段で語を作れなかった字を、条件を少しゆるめて追加する ----
# 第1段の結果（531語）はそのまま残す（乱数も別にする）。追加分は配列の後ろに足すので、今までのレベルの中身は変わらない。
#  (a) 熟語：読みのまちがい候補を増やす（1字の母音・「ん」・小さい「ゃゅょ」をかえる）。書きのまちがい候補は、その字のすべての音読みと訓読みから集める。
#  (b) 熟語ができない字は、送りがなのある語（伺う・慌てる など）で出す。
R2 = random.Random(11)
OKURI = False
VSHIFT = {'あ':'え','い':'え','う':'お','え':'い','お':'う','か':'け','き':'け','く':'こ','け':'き','こ':'く','さ':'せ','し':'せ','す':'そ','せ':'し','そ':'す','た':'て','ち':'て','つ':'と','て':'ち','と':'つ','な':'ね','に':'ね','ぬ':'の','ね':'に','の':'ぬ','は':'へ','ひ':'へ','ふ':'ほ','へ':'ひ','ほ':'ふ','ま':'め','み':'め','む':'も','め':'み','も':'む','や':'よ','ゆ':'よ','よ':'ゆ','ら':'れ','り':'れ','る':'ろ','れ':'り','ろ':'る','わ':'あ','が':'げ','ぎ':'げ','ぐ':'ご','げ':'ぎ','ご':'ぐ','ざ':'ぜ','じ':'ぜ','ず':'ぞ','ぜ':'じ','ぞ':'ず','だ':'で','で':'じ','ど':'ず','ば':'べ','び':'べ','ぶ':'ぼ','べ':'び','ぼ':'ぶ','ぱ':'ぺ','ぴ':'ぺ','ぷ':'ぽ','ぺ':'ぴ','ぽ':'ぷ'}
YO = {'ゃ':'ょ','ゅ':'ょ','ょ':'ゅ'}
def extra_tweaks(sg):
    t = set()
    for i,ch in enumerate(sg):
        if ch in VSHIFT: t.add(sg[:i] + VSHIFT[ch] + sg[i+1:])
        if ch in YO: t.add(sg[:i] + YO[ch] + sg[i+1:]); t.add(sg[:i] + sg[i+1:])
    if sg.endswith('ん') and len(sg) >= 2: t.add(sg[:-1])
    t.discard(sg); t.discard('')
    return {x for x in t if not x.startswith(('ゃ','ゅ','ょ','っ','ん')) and kana_ok(x)}
UNDAK = str.maketrans("がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ","かきくけこさしすせそたちつてとはひふへほはひふへほ")
def base_tweaks(sg):   # 第1段と同じ変え方（濁点・のばす音・小さい「っ」）
    t = {sg.translate(DAK), sg.translate(UNDAK)}
    if sg.endswith('う'): t.add(sg[:-1])
    elif sg[-1] in 'おこそとのほもよろごぞどぼぽょゅ': t.add(sg + 'う')
    if sg.endswith('っ'): t |= {sg[:-1] + e for e in 'くきつち'}
    elif sg[-1:] in ('く','つ','き','ち') and len(sg) >= 2: t.add(sg[:-1] + 'っ')
    t.discard(sg); t.discard('')
    return t
def kana_ok(x):   # 小さい「ゃゅょ」の前は、い段の字だけ（「せょ」のような書けない形を出さない）
    return not re.search(r'[^きしちにひみりぎじぢびぴ][ゃゅょ]', x)
kun_index = {}
for lit, rows_ in KUNROWS.items():
    if lit not in JOYO: continue
    for (_, _, v) in rows_:
        kun_index.setdefault(kata2hira(v.replace('-', '').split('.')[0]), set()).add(lit)
on_index_all = {}
for lit, lst in on_readings.items():
    if lit in JOYO:
        for v in lst: on_index_all.setdefault(v, set()).add(lit)
def ww_pool(c, sg):
    # 音読みの部分は同じ音読みの字、訓読みの部分は同じ訓読みの字から選ぶ。「っ」は元の音（く・つ・き・ち）も見る
    base = sg.rstrip('っ'); keys = {sg} | ({base+'く', base+'つ', base+'き', base+'ち'} if sg.endswith('っ') else set())
    is_on = any(sg in variants(r, False) or sg == r for r in on_readings.get(c, ()))
    pool = set()
    for key in keys:
        pool |= on_index_all.get(key, set()) if is_on else kun_index.get(key, set())
    return pool
def finish_rw(rd, alts, per, seg):
    combos = set()
    for i in range(len(seg)):
        for t in per[i]: combos.add(''.join(seg[:i] + [t] + seg[i+1:]))
    singles = set(combos)
    if len([c2 for c2 in singles if kana_ok(c2) and c2 not in alts and c2 != rd]) < 7:
        for i in range(len(seg)):
            for i2 in range(i+1, len(seg)):
                for t in per[i]:
                    for t2 in per[i2]: combos.add(''.join(seg[:i] + [t] + seg[i+1:i2] + [t2] + seg[i2+1:]))
    combos = [c2 for c2 in combos if kana_ok(c2) and c2 not in alts and c2 != rd and len(c2) >= 2 and not c2.endswith('っ') and 'ぢ' not in c2 and 'づ' not in c2 and not re.search(r'(.)っ[あいうえおなにぬねのまみむめもやゆよらりるれろわん]', c2)]
    R2.shuffle(combos)
    return sorted(combos, key=lambda s2: (0 if s2 in singles else 1, 0 if sum(1 for a,b in zip(s2, rd) if a!=b) + abs(len(s2)-len(rd)) <= 2 else 1))[:12]
BLOCK2 = set('野郎 浮浪者 大喪 港湾局 脱硫 押収 自虐 財閥 戒厳令 栄誉礼 供宴 潤色 巡洋艦 蓄音機 修羅 骸骨 匿名 冗舌 為す 畝り 弄る 苛め 堪らない 軟着陸 発煙筒 満年齢 量販店 殉職 濫伐 懲罰 喪主 遺骸 妾 姦 不倫 全裸 利尿 下痢 鬱病 寡婦 繭糸 斤量 逓信 定款 陵墓 忠魂 桑田 川尻 堀川 弁慶 鬼神 凹み 凄い 畝る 苛める 賄賂 羞恥 殴打 収賄 堀江 慶祝 映倫 扶桑 尿酸 凄まじい 贈賄 晩酌 弾痕 覚醒'.split())
have = {x['k'] for x in words}
words2 = []
oku_words = {}
for w,(r,rd) in best.items():
    m = re.fullmatch(r'([一-龥])([ぁ-ゖ]+)', w)
    if m and m.group(1) in JOYO and w not in BLOCK_WORDS: oku_words.setdefault(m.group(1), []).append((r, len(w), w, rd))
for k in sorted(JH, key=lambda c: freq.get(c, 9999)):
    if k in have or k in BLOCK_K: continue
    got = None
    # (a) 熟語
    cands = sorted([(best[w][0]>=100, len(w), sum(1 for c in w if c not in ELEM), best[w][0], w) for w in best if k in w and ok_word(w)])
    for _, _, _, _, w in cands:
        if w in used or w in BLOCK2: continue
        rd = best[w][1]
        if not re.fullmatch(r'[ぁ-ゖー]+', rd): continue
        seg = segment(w, rd)
        if not seg: continue
        alts = {kata2hira(x) for x in forms.get(w, set())}
        per = []
        for i,c in enumerate(w):
            t = extra_tweaks(seg[i]) | base_tweaks(seg[i]) | {r_ for r_ in on_readings.get(c, ()) if r_ != seg[i]}
            per.append(sorted(t))
        rw = finish_rw(rd, alts, per, seg)
        wr = []
        for i,c in enumerate(w):
            for alt in sorted(ww_pool(c, seg[i]), key=lambda x: freq.get(x, 9999)):
                if alt == c or alt in BLOCK_K: continue
                nw = w[:i] + alt + w[i+1:]
                if nw in forms: continue
                wr.append((0 if c==k else 1, freq.get(alt, 9999), nw))
        wr = [x[2] for x in sorted(wr)]
        if len(rw) >= 7 and len(wr) >= 7:
            got = { 'w': w, 'r': rd, 'seg': seg, 'alts': sorted(alts), 'rw': rw, 'ww': wr[:12] }; break
    # (b) 送りがなのある語：まちがい候補が不自然になる（「相う」など）ので、今は使わない（OKURI=False）
    if not got and OKURI:
        for r_, _, w, rd in sorted(oku_words.get(k, [])):
            if w in used or r_ >= 100 or w in BLOCK2: continue
            okuri = w[1:]
            if not rd.endswith(okuri) or len(rd) <= len(okuri): continue
            kp = rd[:-len(okuri)]
            if kp not in readings.get(k, set()): continue
            alts = {kata2hira(x) for x in forms.get(w, set())}
            t = extra_tweaks(kp) | base_tweaks(kp) | {x for x in readings.get(k, set()) if x != kp and len(x) >= 1}
            rw = [x + okuri for x in t]
            rw = [x for x in rw if x not in alts and x != rd and len(x) >= 2]
            R2.shuffle(rw); rw = sorted(rw, key=lambda s2: (0 if abs(len(s2)-len(rd)) <= 1 else 1))[:12]
            wr = []
            for alt in sorted(ww_pool(k, kp) | on_index_all.get((on_readings.get(k) or [''])[0], set()), key=lambda x: freq.get(x, 9999)):
                if alt == k or alt in BLOCK_K: continue
                nw = alt + okuri
                if nw in forms: continue
                wr.append(nw)
            if len(rw) >= 7 and len(wr) >= 7:
                got = { 'w': w, 'r': rd, 'seg': [kp], 'ok': okuri, 'alts': sorted(alts), 'rw': rw, 'ww': wr[:12] }; break
    if not got: continue
    used.add(got['w'])
    kun = sorted({kata2hira(v.replace('-','')).replace('.', '（') + ('）' if '.' in v else '') for (lit2, rt, v) in KUNROWS.get(k, [])})
    got.update({ 'k': k, 'on': [hira2kata(x) for x in on_readings.get(k, [])][:3], 'kun': kun[:3], 'freq': freq.get(k, 9999), 'add': 1 })
    words2.append(got)
n2 = len(words2)
for i, x in enumerate(words2): x['g'] = 1 + (i*3)//max(1, n2)
print('第2段で追加：', n2, '語（うち送りがな', sum(1 for x in words2 if 'ok' in x), '）')
words += words2
print('合計', len(words), '語')
json.dump(words, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kanji_words.json'), 'w'), ensure_ascii=False, indent=0)
for x in random.sample(words2, min(40, len(words2))): print(x['g'], x['k'], x['w'], x['r'], '|', ' '.join(x['rw'][:7]), '|', ' '.join(x['ww'][:7]))
