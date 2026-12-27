/* 中学英語（単語・熟語）eitango/ のデータ点検（2026-12-27）
   使い方：node tools/check_eitango.js
   ・各ステージ50個／必要な項目がそろっているか／同じ語が2回出ていないか／熟語の例文に [[ ]]（つづり練習の空所）があるか
   ・例文に、その語（熟語）がふくまれているか（変化形もあるので「注意」だけ） */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const ctx = { window: {} }; vm.createContext(ctx);
for (const f of ['eitango/data_words.js', 'eitango/data_idioms.js']) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8').replace(/ET_(WORDS|IDIOMS)\.push/g, 'window.ET_$1.push'), ctx);
let err = 0, warn = 0;
const E = m => { err++; console.log('エラー：' + m); }, Wn = m => { warn++; console.log('注意：' + m); };
for (const [key, req, name] of [['ET_WORDS', ['en','pos','ja','ex','exJa','tip'], '単語'], ['ET_IDIOMS', ['en','ja','ex','exJa','tip'], '熟語']]) {
  const stages = ctx.window[key] || []; const seen = new Set(); let n = 0;
  stages.forEach(st => {
    if (!st.id || !st.name || !st.level) E(`${name} ステージの id・name・level がない`);
    if (st.items.length !== 50) Wn(`${name} ${st.name}：${st.items.length}個（50個が決まり）`);
    st.items.forEach(it => {
      n++;
      req.forEach(k => { if (!it[k]) E(`${name} ${st.name}「${it.en}」：${k} がない`); });
      if (key === 'ET_WORDS' && it.pr && (it.pr.normalize('NFD').match(/\u0301/g) || []).length !== 1) E(`単語「${it.en}」：発音記号の「´」（いちばん強く読むところ）が1つではない`);
      if (key === 'ET_WORDS' && !it.pr) Wn(`単語「${it.en}」：発音記号（pr）がない。python3 tools/eitango_pron.py を実行`);
      if (key === 'ET_WORDS' && it.ac && !(it.ac[0] >= 0 && it.ac[1] <= it.en.length && it.ac[0] < it.ac[1] && /^[aeiouy]+$/i.test(it.en.slice(it.ac[0], it.ac[1])))) E(`単語「${it.en}」：アクセントの位置（ac）がつづりの母音字をさしていない`);
      if (key === 'ET_WORDS' && it.pos === '動詞' && !/^[a-z]+ - [a-z]+ - [a-z]+$/.test(it.forms || '')) E(`単語「${it.en}」：動詞なのに forms（原形 - 過去形 - 過去分詞）がない。node tools/eitango_forms.py を実行`);
      if (seen.has(it.en)) E(`${name}「${it.en}」が2回出ている`); seen.add(it.en);
      if (key === 'ET_IDIOMS' && !/\[\[.+?\]\]/.test(it.ex)) E(`熟語「${it.en}」：例文に [[ ]] がない`);
      if (key === 'ET_WORDS' && !new RegExp('\\b' + it.en.slice(0, Math.max(3, it.en.length - 2)), 'i').test(it.ex) && !((it.tip.match(/[A-Za-z]+/g) || []).some(w => w.length > 2 && new RegExp('\\b' + w + '\\b', 'i').test(it.ex)))) Wn(`単語「${it.en}」：例文にその語が見つからない（変化形なら問題なし）`);
    });
  });
  console.log(`${name}：${stages.length}ステージ・${n}個`);
}
const idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), et = fs.readFileSync(path.join(root, 'eitango/index.html'), 'utf8');
const u1 = (idx.match(/const SYNC_URL_DEFAULT = "([^"]*)"/)||[])[1], u2 = (et.match(/var ET_SYNC_URL_DEFAULT = "([^"]*)"/)||[])[1];
if (u1 !== u2) E('eitango/index.html の送り先（ET_SYNC_URL_DEFAULT）が、本体の SYNC_URL_DEFAULT とちがう');
console.log(`eitango 点検　エラー：${err}件　注意：${warn}件`);
process.exitCode = err ? 1 : 0;
