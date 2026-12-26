/* ためし版をつくる（2026-12-21）
   使い方：node tools/make_beta.js
   ・index.html と teacher.html から beta/index.html・beta/teacher.html をつくる。
   ・画像などは本番のもの（../gacha/ など）を使う（<base href="../">）。
   ・画面のいちばん上に「ためし版」の帯を出す。版番号のうしろに「-ためし版」をつける。
   ・送り先（受け取りシート）は本番と同じ。先生が確かめるときは、なまえを「99 テスト」にする。
   進め方：まず beta/ だけを GitHub に反映 → 先生が https://mickellllll.github.io/gakushu-app28/beta/ で確かめる → 了承後に本番（index.html）を反映 */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
fs.mkdirSync(path.join(root, 'beta'), { recursive: true });
const banner = '<div style="position:sticky;top:0;z-index:100000;background:#E8590C;color:#fff;text-align:center;font:700 14px sans-serif;padding:6px">🧪 ためし版（先生の確認用）― 児童には配らないでください。なまえは「99 テスト」で使ってください。</div>';
for (const f of ['index.html', 'teacher.html']) {
  let s = fs.readFileSync(path.join(root, f), 'utf8');
  s = s.replace(/<head>/i, '<head>\n<base href="../">');
  s = s.replace(/<body([^>]*)>/i, (m) => m + '\n' + banner);
  s = s.replace(/var APP_VERSION = "([^"]+)";/, 'var APP_VERSION = "$1-ためし版";');
  s = s.replace(/href="index\.html"/g, 'href="beta/index.html"').replace(/href="teacher\.html"/g, 'href="beta/teacher.html"').replace(/location\.href = "teacher\.html"/g, 'location.href = "beta/teacher.html"');
  // まちがい別ヒント（2026-12-22 別ファイル）：ためし版は beta/miss_hints.js を読む（本番のヒントを、反映前に変えないため）
  s = s.replace(/var MH_FILE = "miss_hints\.js"/, 'var MH_FILE = "beta/miss_hints.js"');
  // 問題データ（2026-12-26 別ファイル）：ためし版は beta/q_data.js を読む
  s = s.replace(/src="q_data\.js\?/, 'src="beta/q_data.js?');
  // 学年のゾーン（2026-12-26 data/ フォルダ）：ためし版は beta/data/ を読む
  s = s.replace(/var ZONE_FILE = \{ g5:"data\/g5\.js", jh:"data\/jh\.js" \};/, 'var ZONE_FILE = { g5:"beta/data/g5.js", jh:"beta/data/jh.js" };');
  fs.writeFileSync(path.join(root, 'beta', f), s);
  console.log('beta/' + f + ' をつくりました（' + Math.round(s.length / 1024) + 'KB）');
}
fs.copyFileSync(path.join(root, 'miss_hints.js'), path.join(root, 'beta', 'miss_hints.js'));
console.log('beta/miss_hints.js をつくりました');
fs.copyFileSync(path.join(root, 'q_data.js'), path.join(root, 'beta', 'q_data.js'));
console.log('beta/q_data.js をつくりました');
fs.mkdirSync(path.join(root, 'beta', 'data'), { recursive: true });
for (const z of fs.readdirSync(path.join(root, 'data')).filter(x => /\.js$/.test(x))) { fs.copyFileSync(path.join(root, 'data', z), path.join(root, 'beta', 'data', z)); console.log('beta/data/' + z + ' をつくりました'); }
