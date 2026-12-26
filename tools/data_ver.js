/* 問題データの版のしるしを、index.html に書きこむ（2026-12-26）
   使い方：q_data.js や data/ のファイルを直したら  node tools/data_ver.js
   ・q_data.js … 読みこみ（q_data.js?v=…）のしるし
   ・data/*.js（学年のゾーン：g5・jh）… ZONE_VER のしるし
   ・中身から計算したしるしをつけて読みこむので、ブラウザに古いデータが残らない。 */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const hash = b => crypto.createHash('sha1').update(b).digest('hex').slice(0, 10);
const f = path.join(root, 'index.html');
let s = fs.readFileSync(f, 'utf8');
const ver = hash(fs.readFileSync(path.join(root, 'q_data.js')));
const re = /src="q_data\.js\?v=[0-9a-f]*"/;
if (!re.test(s)) { console.error('index.html に q_data.js の読みこみが見つかりません'); process.exit(1); }
s = s.replace(re, 'src="q_data.js?v=' + ver + '"');
console.log('q_data.js の版のしるしを ' + ver + ' にしました');
const zm = s.match(/var ZONE_VER = (\{[^}]*\});/);
if (zm) {
  const zv = JSON.parse(zm[1]);
  for (const z of Object.keys(zv)) {
    const p = path.join(root, 'data', z + '.js');
    if (!fs.existsSync(p)) { console.error('data/' + z + '.js がありません'); process.exit(1); }
    zv[z] = hash(fs.readFileSync(p));
    console.log('data/' + z + '.js の版のしるしを ' + zv[z] + ' にしました');
  }
  s = s.replace(zm[0], 'var ZONE_VER = ' + JSON.stringify(zv) + ';');
}
fs.writeFileSync(f, s);
