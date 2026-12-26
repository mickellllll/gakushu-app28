/* 問題データ（q_data.js）の版のしるしを、index.html の読みこみ（q_data.js?v=…）に書きこむ（2026-12-26）
   使い方：q_data.js を直したら  node tools/data_ver.js
   ・中身から計算したしるしを ?v= につけて読みこむので、ブラウザに古いデータが残らない。 */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const js = fs.readFileSync(path.join(root, 'q_data.js'));
const ver = crypto.createHash('sha1').update(js).digest('hex').slice(0, 10);
const f = path.join(root, 'index.html');
let s = fs.readFileSync(f, 'utf8');
const re = /src="q_data\.js\?v=[0-9a-f]*"/;
if (!re.test(s)) { console.error('index.html に q_data.js の読みこみが見つかりません'); process.exit(1); }
s = s.replace(re, 'src="q_data.js?v=' + ver + '"');
fs.writeFileSync(f, s);
console.log('q_data.js の版のしるしを ' + ver + ' にしました');
