/* 5年のデータ（data/g5.js）の点検：テンプレートを何回も作って、選択肢の数・重なり・ふりがなもれ・ヒントの数を確かめる。
   使い方：node tools/check_g5.js   （エラーがあれば一覧を出して終了コード1） */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
global.window = global;
let Z = null; global.mcZoneData = (z, o) => { Z = o; };
new Function(fs.readFileSync(path.join(root, 'data/g5.js'), 'utf8'))();
const E = [], W = []; let nFix = 0, nGen = 0;
const strip = t => String(t == null ? '' : t).replace(/<rt>[\s\S]*?<\/rt>/g, '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const noRubyKanji = t => String(t).replace(/<u>[\s\S]*?<\/u>/g, '').replace(/<span class="nr">[\s\S]*?<\/span>/g, '').replace(/<ruby>[\s\S]*?<\/ruby>/g, '').replace(/<[^>]+>/g, '').match(/[\u4e00-\u9fff々]/g) || [];
const missing = {};
function chk(q, where, mhl, isTpl) {
  const ch = q.choices || [];
  if (![4, 8].includes(ch.length)) E.push(`${where}：選択肢が${ch.length}個「${strip(q.q).slice(0, 30)}」`);
  if (!(q.answer >= 0 && q.answer < ch.length)) E.push(`${where}：正解の番号が範囲外`);
  const s = ch.map(strip); s.forEach((x, i) => { if (!x || /undefined|NaN|null/.test(x)) E.push(`${where}：選択肢${i + 1}がおかしい「${x}」`); if (s.indexOf(x) !== i) E.push(`${where}：選択肢が重なる「${x}」 問題：${strip(q.q)}`); });
  // 値が同じ（0.30 と 0.3 など）
  const v = s.map(x => { const m = x.match(/^(\d+(?:\.\d+)?)(.*)$/); return m ? [+m[1], m[2]] : null; });   // 数と単位が同じなら同じ選択肢
  v.forEach((x, i) => { if (x) v.forEach((y, j) => { if (j > i && y && x[0] === y[0] && x[1] === y[1]) E.push(`${where}：値が同じ選択肢「${s[i]}」「${s[j]}」`); }); });
  [q.q, q.explain].concat(ch).forEach(t => { noRubyKanji(t).forEach(k => { missing[k] = (missing[k] || 0) + 1; }); if ((String(t).match(/<ruby>/g) || []).length !== (String(t).match(/<\/ruby>/g) || []).length) E.push(where + '：ruby の数が合わない'); if (/undefined|NaN/.test(String(t))) E.push(`${where}：文に undefined / NaN「${strip(t).slice(0, 40)}」`); });
  [q.q].concat(ch).forEach(t => { if (/\.\d{5,}/.test(strip(t))) E.push(`${where}：小数点より下が5けた以上の数（計算の誤差のおそれ）「${strip(t).slice(0, 40)}」`); });
  if (!q.cat) E.push(where + '：cat なし'); if (!q.explain) E.push(where + '：explain なし');
  // 分数・小数・整数を大きさにそろえて、まちがいの選択肢どうしが同じ大きさになっていないか（テンプレートだけ）
  if (isTpl) { const fv = t => { let m; if ((m = t.match(/^(\d+)と(\d+)\/(\d+)(\D*)$/))) return [(+m[1]) * (+m[3]) + (+m[2]), +m[3], m[4]]; if ((m = t.match(/^(\d+)\/(\d+)(\D*)$/))) return [+m[1], +m[2], m[3]]; if ((m = t.match(/^(\d+)(?:\.(\d+))?(\D*)$/))) { const d = m[2] ? 10 ** m[2].length : 1; return [(+m[1]) * d + (m[2] ? +m[2] : 0), d, m[3]]; } return null; };
    const g = (a, b) => { while (b) [a, b] = [b, a % b]; return a; }, k = t => { const v = fv(t); if (!v || !v[1]) return null; const c = g(v[0], v[1]) || 1; return v[0] / c + '/' + v[1] / c + '|' + v[2]; };
    const ak = k(s[q.answer]), ws = s.filter((x, i) => i !== q.answer).map(k).filter(x => x && x !== ak);
    if (new Set(ws).size !== ws.length) E.push(`${where}：まちがいの選択肢どうしが同じ大きさ「${s.join(' / ')}」`); }
  if (mhl && mhl.length !== ch.length) E.push(`${where}：ヒントの数（${mhl.length}）が選択肢（${ch.length}）と合わない`);
}
for (const sid in Z) for (const u of Z[sid].units) for (const l of (u.levels || [])) for (const [arr, tag] of [[l.questions, ''], [l.hardQuestions || [], '（難）']]) {
  const w = `${sid}/${u.name}/${l.name}${tag}`;
  if (!tag && arr.length < 8) E.push(`${w}：問題が${arr.length}こ（8こ以上ほしい）`);
  arr.forEach((q, k) => {
    if (q.isTemplate) { for (let t = 0; t < 400; t++) { const g = q.generate(); nGen++; chk(Object.assign({ cat: q.cat }, g), `${w} ${q.id}`, g.mhl, true); } }
    else { nFix++; chk(q, `${w} #${k + 1}`, q.mh); }
  });
}
// ふりがな辞書（RBD）に、同じ言葉がちがう読みで2回書かれていないか
{ const src = fs.readFileSync(path.join(root, 'data/g5.js'), 'utf8'), a = src.indexOf('var RBD = {'), b = src.indexOf('};', a), seen = {};
  for (const m of src.slice(a, b).matchAll(/"([^"]+)":"([^"]+)"/g)) { if (seen[m[1]] && seen[m[1]] !== m[2]) E.push(`ふりがな辞書で「${m[1]}」の読みが2つある（${seen[m[1]]}／${m[2]}）`); seen[m[1]] = seen[m[1]] || m[2]; } }
const mk = Object.keys(missing); if (mk.length) E.push('ふりがなのない漢字：' + mk.map(k => k + '×' + missing[k]).join(' ') + '（data/g5.js の RBD に足す）');
const uniq = [...new Set(E)];
console.log(`5年の点検：固定の問題 ${nFix}問、テンプレートで作った問題 ${nGen}問　エラー：${uniq.length}件`);
uniq.slice(0, 40).forEach(e => console.log(' ✗ ' + e));
process.exit(uniq.length ? 1 : 0);
