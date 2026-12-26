/* まなびチェック 反映前の自動点検（2026-12-21）
   使い方：node tools/check_app.js [index.html のパス]
   ・ページのスクリプトに文法の誤りがないか
   ・ページを実際に開いて、エラーが出ないか
   ・問題データ（DATA と まとめテスト VT_DATA）：選択肢の数・正解の番号・選択肢の重複・cat と explain の有無・1単元の問題数
   ・児童に見える文に「業者」の語がないか
   エラーが1つでもあれば、終了コード1で終わる（反映しない） */
const fs = require('fs'), path = require('path');
const PW = process.env.PLAYWRIGHT || '/opt/npm-tools/node_modules/playwright';
const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
const file = path.resolve(process.argv[2] || path.join(__dirname, '..', 'index.html'));
const errors = [], warns = [];
const html = fs.readFileSync(file, 'utf8');
// 1) 文法
const re = /<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g; let m, i = 0;
while ((m = re.exec(html))) { i++; try { new Function(m[1]); } catch (e) { errors.push(`文法の誤り（script ${i}）：${e.message}`); } }
// 2) ファイルの大きさ（太りすぎの警告。上限に近づいたら、問題データを別ファイルに分けることを考える）
{ const bytes = Buffer.byteLength(html), gz = require('zlib').gzipSync(html).length, MB = 1024 * 1024;
  console.log(`ファイルの大きさ：${(bytes / MB).toFixed(1)}MB（圧縮後 ${(gz / MB).toFixed(2)}MB）`);
  if (bytes > 8 * MB || gz > 2 * MB) warns.push(`ファイルの大きさ：${(bytes / MB).toFixed(1)}MB（圧縮後 ${(gz / MB).toFixed(2)}MB）が上限（8MB／圧縮後2MB）をこえた。問題データを別ファイルに分けることを考える`); }
// 2b) まちがい別ヒント（別ファイル miss_hints.js）：ファイルがあるか・版のしるしが合っているか
{ const mv = (html.match(/MH_VER = "([0-9a-f]*)"/) || [])[1], mf = (html.match(/var MH_FILE = "([^"]+)"/) || [])[1];
  if (mv !== undefined) {
    const base = /<base href="\.\.\/">/.test(html) ? path.join(path.dirname(file), '..') : path.dirname(file);
    const hf = path.join(base, mf || 'miss_hints.js');
    if (!fs.existsSync(hf)) errors.push('まちがい別ヒントのファイルがない：' + hf);
    else { const hv = require('crypto').createHash('sha1').update(fs.readFileSync(hf)).digest('hex').slice(0, 10);
      if (hv !== mv) errors.push(`まちがい別ヒントの版のしるし（MH_VER=${mv}）が、ファイルの中身（${hv}）と合っていない。node tools/hints_ver.js を実行する`); } } }
// 2c) 問題データ（別ファイル q_data.js・2026-12-26）：ファイルがあるか・版のしるしが合っているか・大きさ
{ const qm = html.match(/src="((?:beta\/)?q_data\.js)\?v=([0-9a-f]*)"/);
  if (!qm) errors.push('index.html に q_data.js の読みこみがない');
  else { const base = /<base href="\.\.\/">/.test(html) ? path.join(path.dirname(file), '..') : path.dirname(file);
    const qf = path.join(base, qm[1]);
    if (!fs.existsSync(qf)) errors.push('問題データのファイルがない：' + qf);
    else { const buf = fs.readFileSync(qf), qv = require('crypto').createHash('sha1').update(buf).digest('hex').slice(0, 10), MB = 1024 * 1024;
      console.log(`問題データ（q_data.js）の大きさ：${(buf.length / MB).toFixed(1)}MB`);
      if (qv !== qm[2]) errors.push(`問題データの版のしるし（v=${qm[2]}）が、ファイルの中身（${qv}）と合っていない。node tools/data_ver.js を実行する`);
      try { new Function(buf.toString('utf8')); } catch (e) { errors.push('q_data.js の文法の誤り：' + e.message); }
      if (buf.length > 12 * MB) warns.push(`q_data.js が ${(buf.length / MB).toFixed(1)}MB になった。データをさらに分けることを考える`); } } }
// 2d) 学年のゾーン（data/*.js・2026-12-26）：ファイルがあるか・版のしるし・文法・大きさ
{ const MB = 1024 * 1024, zm = html.match(/var ZONE_VER = (\{[^}]*\});/), fm = html.match(/var ZONE_FILE = (\{[^}]*\});/);
  const base = /<base href="\.\.\/">/.test(html) ? path.join(path.dirname(file), '..') : path.dirname(file);
  if (zm && fm) { const zv = JSON.parse(zm[1]); const zf = Function('return ' + fm[1])();
    for (const z of Object.keys(zv)) { const zfile = path.join(base, zf[z] || '');
      if (!zf[z] || !fs.existsSync(zfile)) { errors.push('学年のゾーン ' + z + ' のファイル（' + zf[z] + '）がない'); continue; }
      const zb = fs.readFileSync(zfile); const h = require('crypto').createHash('sha1').update(zb).digest('hex').slice(0, 10);
      if (zv[z] !== h) errors.push('data/' + z + '.js の版のしるしが古い（node tools/data_ver.js を実行する）');
      try { new Function(zb.toString('utf8')); } catch (e) { errors.push('data/' + z + '.js の文法の誤り：' + e.message); }
      console.log(`学年のゾーン ${z}：${(zb.length / 1024).toFixed(0)}KB`);
      if (zb.length > 8 * MB) warns.push(`data/${z}.js が ${(zb.length / MB).toFixed(1)}MB になった。教科ごとに分けることを考える`); } } }
if (errors.length) { report(); process.exit(1); }
(async () => {
  const { chromium } = require(PW);
  const b = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const c = await b.newContext(); await c.route(/^https?:\/\//, r => r.abort());
  const p = await c.newPage();
  p.on('pageerror', e => errors.push('ページを開いたときのエラー：' + e.message));
  await p.goto('file://' + file); await p.waitForTimeout(2000);
  if (!(await p.evaluate(() => !!window.QD))) errors.push('問題データ（q_data.js）を読みこめなかった');
  { const zr = await p.evaluate(async () => { if (typeof ZONE_FILE === 'undefined') return null; const out = {}; for (const z of Object.keys(ZONE_FILE)) out[z] = await zoneLoad(z); return out; });
    if (zr) Object.keys(zr).forEach(z => { if (!zr[z]) errors.push('学年のゾーン ' + z + ' を読みこめなかった'); }); }
  { const mh = await p.evaluate(() => typeof MH_STATE === 'undefined' ? null : [MH_STATE, Object.keys(MISS_HINTS).length]);
    if (mh) { if (mh[0] !== 'ok') errors.push('まちがい別ヒントのファイルを読みこめなかった（' + mh[0] + '）'); else console.log('まちがい別ヒント：' + mh[1] + '問分を読みこみ'); } }
  const res = await p.evaluate(() => {
    const E = [], W = [], strip = t => String(t == null ? '' : t).replace(/<rt>[\s\S]*?<\/rt>/g, '').replace(/<[^>]+>/g, '').replace(/[\s　]+/g, ' ').trim();   // 空白は1つにまとめる（英語の語の区切りは区別する）
    let nq = 0;
    function checkQ(q, where) {
      nq++;
      if (!q || typeof q !== 'object') { E.push(where + '：問題の形がおかしい'); return; }
      if (!Array.isArray(q.choices)) { if (q.choices !== undefined || q.c !== undefined) E.push(where + '：choices が配列でない'); return; }
      const ch = q.choices, n = ch.length, a = q.answer;
      // 同訓異字（同じ読みの漢字）は、その読みをもつ漢字ぜんぶが選択肢なので 2〜4個でよい（4つ目を作ると、実在しない書き方や意味の重なる漢字になる）
      const homo = /同じ読みの漢字/.test(where);
      if (!(homo ? [2, 3, 4] : [2, 4, 8]).includes(n)) W.push(`${where}：選択肢が${n}個`);
      if (!Number.isInteger(a) || a < 0 || a >= n) E.push(`${where}：正解の番号（answer=${a}）が選択肢の範囲外`);
      const seen = {}; ch.forEach((x, k) => { const s = strip(x); if (!s) E.push(`${where}：選択肢${k + 1}が空`); if (seen[s] !== undefined) E.push(`${where}：選択肢${seen[s] + 1}と${k + 1}が同じ「${s}」`); seen[s] = k; });
      // 同じ値の選択肢（例：15/8 と 1と7/8、2/3 と 4/6、0.5 と 1/2）。正解と同じ値なら、正解が2つになる
      const val = x => { let t = strip(x).replace(/[０-９．／]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0)).replace(/(cm|m|g|kg|L|dL|mL|円|個|本|枚|人|分|秒|時間|日|倍|cm²|m²|cm³|m³|km|度|%|％)+$/, '');
        let m2 = t.match(/^(\d+)と(\d+)\/(\d+)$/); if (m2) return +m2[1] + m2[2] / m2[3];
        m2 = t.match(/^(\d+)\/(\d+)$/); if (m2) return m2[1] / m2[2];
        m2 = t.match(/^\d+(\.\d+)?$/); if (m2) return +t; return null; };
      const vs = ch.map(val);
      const us0 = ch.map(x => (strip(x).match(/(cm|m|g|kg|L|dL|mL|円|個|本|枚|人|分|秒|時間|日|倍|cm²|m²|cm³|m³|km|度|%|％)+$/) || [''])[0]);
      if (vs.filter(v => v !== null).length >= 2) vs.forEach((v, k) => { if (v === null || k === a || vs[a] === null) return; if (us0[k] === us0[a] && Math.abs(v - vs[a]) < 1e-9) E.push(`${where}：選択肢${k + 1}「${strip(ch[k])}」が正解「${strip(ch[a])}」と同じ値`); });
      const us = ch.map(x => (strip(x).match(/(cm|m|g|kg|L|dL|mL|円|個|本|枚|人|分|秒|時間|日|倍|cm²|m²|cm³|m³|km|度|%|％)+$/) || [''])[0]);
      vs.forEach((v, k) => { if (v === null || k === a) return; for (let j = k + 1; j < vs.length; j++) if (j !== a && vs[j] !== null && us[j] === us[k] && Math.abs(v - vs[j]) < 1e-9) E.push(`${where}：誤答の選択肢${k + 1}「${strip(ch[k])}」と${j + 1}「${strip(ch[j])}」が同じ値`); });
      if (!q.cat) W.push(where + '：cat なし');
      if (!q.explain) W.push(where + '：explain なし');
      const txt = [q.q, q.explain].concat(ch).join(' ');
      // 漢字テスト対策の仕組みを表す「業者」は出さない（社会の「同業者」「金融業者」など、歴史の用語は対象外）
      if (/業者/.test(txt.replace(/同業者|金融業者|業者（|運送業者/g, '')) && !/^shakai\//.test(where)) E.push(where + '：児童に見える文に「業者」');
      if ((txt.match(/<ruby>/g) || []).length !== (txt.match(/<\/ruby>/g) || []).length) E.push(where + '：<ruby> の開きと閉じの数が合わない');
    }
    function pool(arr, where) {
      if (!Array.isArray(arr)) return;
      const real = arr.filter(q => q && (Array.isArray(q.choices) || q.isTemplate));   // テンプレート問題（毎回ちがう問題を作る）も1問と数える
      // 難問の枠（hardQuestions）は1テストに1問だけ使うので、数の注意は出さない
      if (!/（難）$/.test(where) && real.length && real.length < 8) W.push(`${where}：問題が${real.length}問（7問ランダムには8問以上ほしい）`);
      arr.forEach((q, k) => { if (q && Array.isArray(q.choices)) checkQ(q, `${where} #${k + 1}「${strip(q.q).slice(0, 18)}」`); });
    }
    for (const s in DATA) for (const u of (DATA[s].units || [])) {
      const w = `${s}/${strip(u.name)}`;
      pool(u.questions, w); pool(u.hardQuestions, w + '（難）');
      (u.levels || []).forEach(l => { pool(l.questions, `${w}/${strip(l.name)}`); pool(l.hardQuestions, `${w}/${strip(l.name)}（難）`); });
      if (Array.isArray(u.items)) u.items.forEach((it, k) => { if (it && Array.isArray(it.questions)) it.questions.forEach((q, j) => checkQ(q, `${w}/読解${k + 1}-${j + 1}`)); });
    }
    // まとめテスト（c / a の形）
    if (typeof VT_DATA !== 'undefined') VT_DATA.forEach(q => {
      nq++; const n = (q.c || []).length;
      if (!Number.isInteger(q.a) || q.a < 0 || q.a >= n) E.push(`まとめテスト ${q.id}：正解の番号が範囲外`);
      const seen = {}; (q.c || []).forEach((x, k) => { const s = strip(x); if (seen[s] !== undefined) E.push(`まとめテスト ${q.id}：選択肢${seen[s] + 1}と${k + 1}が同じ`); seen[s] = k; });
    });
    return { E, W, nq };
  });
  errors.push(...res.E); warns.push(...res.W);
  await b.close();
  report(res.nq); process.exit(errors.length ? 1 : 0);
})().catch(e => { errors.push('点検そのものが止まった：' + e.message); report(); process.exit(1); });
function report(nq) {
  console.log(`点検した問題：${nq || '-'}問　エラー：${errors.length}件　注意：${warns.length}件`);
  errors.slice(0, 80).forEach(e => console.log('  ❌ ' + e));
  const byKind = {}; warns.forEach(w => { const k = w.replace(/^.*：/, '').replace(/\d+/g, 'N'); byKind[k] = (byKind[k] || 0) + 1; });
  Object.keys(byKind).forEach(k => console.log(`  ⚠️ ${k}：${byKind[k]}件`));
  if (process.env.VERBOSE) warns.forEach(w => console.log('     ' + w));
}
