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
print(len(JH), 'jh kanji;', len(words), 'words')
n = len(words)
for i, x in enumerate(words): x['g'] = 1 + (i*3)//n
json.dump(words, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kanji_words.json'), 'w'), ensure_ascii=False, indent=0)
for x in random.sample(words, 25): print(x['g'], x['k'], x['w'], x['r'], '|', ' '.join(x['rw'][:7]), '|', ' '.join(x['ww'][:7]))
