# 単語コースの動詞に「原形－過去形－過去分詞」（forms）をつける（2026-12-27）
# 使い方：python3 tools/eitango_forms.py （forms がない動詞にだけ足す。何度実行しても同じ結果）
import re, os
IRR = {
 'understand':'understood','forget':('forgot','forgotten'),'begin':('began','begun'),'bring':'brought','build':'built','choose':('chose','chosen'),
 'lose':'lost','send':'sent','spend':'spent','grow':('grew','grown'),'tell':'told','think':'thought','know':('knew','known'),'make':'made',
 'take':('took','taken'),'give':('gave','given'),'find':'found','feel':'felt','keep':'kept','leave':'left','meet':'met','read':'read',
 'write':('wrote','written'),'speak':('spoke','spoken'),'hear':'heard','buy':'bought','sell':'sold','pay':'paid','teach':'taught',
 'become':('became','become'),'catch':'caught','hold':'held','break':('broke','broken'),'fall':('fell','fallen'),'draw':('drew','drawn'),
 'sing':('sang','sung'),'swim':('swam','swum'),'run':('ran','run'),'sit':'sat','stand':'stood','sleep':'slept','wake':('woke','woken'),
 'lend':'lent','win':'won','hurt':'hurt','blow':('blew','blown'),'cut':'cut','fight':'fought','fly':('flew','flown'),'hide':('hid','hidden'),
 'hit':'hit','mean':'meant','ride':('rode','ridden'),'rise':('rose','risen'),'show':('showed','shown'),'wear':('wore','worn'),
 'shine':'shone','spread':'spread','throw':('threw','thrown'),
 'cost':'cost','fit':'fit','forgive':('forgave','forgiven'),'hang':'hung','lead':'led','lie':('lay','lain'),'shake':('shook','shaken'),
 'shoot':'shot','steal':('stole','stolen'),
 'bend':'bent','bite':('bit','bitten'),'dig':'dug','feed':'fed','freeze':('froze','frozen'),'overcome':('overcame','overcome'),
 'deal':'dealt','shut':'shut','sink':('sank','sunk'),'seek':'sought','forbid':('forbade','forbidden'),'beat':('beat','beaten'),'quit':'quit','shrink':('shrank','shrunk'),'split':'split','strike':'struck','tear':('tore','torn'),'bear':('bore','borne'),'breed':'bred','sweep':'swept','upset':'upset',
}
DOUBLE = {'stop','plan','drop','prefer','admit','control','chat','occur','permit','regret','nod','submit','wrap','commit','equip','grab','transfer'}
# アメリカ英語：cancel → canceled（l は重ねない）
def reg(v):
    if v in DOUBLE: return v + v[-1] + 'ed'
    if v.endswith('e'): return v + 'd'
    if re.search(r'[^aeiou]y$', v): return v[:-1] + 'ied'
    return v + 'ed'
def forms(v):
    if v in IRR:
        x = IRR[v]; p, pp = (x, x) if isinstance(x, str) else x
    else:
        p = pp = reg(v)
    return v + ' - ' + p + ' - ' + pp
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'eitango', 'data_words.js')
s = open(p, encoding='utf-8').read()
def rep(m):
    line = m.group(0)
    if 'forms:' in line: return line
    v = m.group(1)
    f = forms(v)
    irr = ' irr:1,' if v in IRR else ''
    return line.replace('pos:"動詞",', 'pos:"動詞", forms:"' + f + '",' + irr, 1)
s2 = re.sub(r'\{ en:"([^"]+)", pos:"動詞",[^\n]*', rep, s)
open(p, 'w', encoding='utf-8').write(s2)
print('irregular', sum(1 for v in re.findall(r'\{ en:"([^"]+)", pos:"動詞"', s2) if v in IRR), 'verbs', len(re.findall(r'pos:"動詞"', s2)))
