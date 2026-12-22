/* まちがい別ヒント（miss_hints.js）の版のしるしを、index.html の MH_VER に書きこむ（2026-12-22）
   使い方：miss_hints.js を直したら  node tools/hints_ver.js
   ・中身から計算したしるしを ?v= につけて読みこむので、ブラウザに古いヒントが残らない。 */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const js = fs.readFileSync(path.join(root, 'miss_hints.js'));
const ver = crypto.createHash('sha1').update(js).digest('hex').slice(0, 10);
const f = path.join(root, 'index.html');
let s = fs.readFileSync(f, 'utf8');
const re = /MH_VER = "[0-9a-f]*"/;
if (!re.test(s)) { console.error('index.html に MH_VER が見つかりません'); process.exit(1); }
s = s.replace(re, 'MH_VER = "' + ver + '"');
fs.writeFileSync(f, s);
console.log('MH_VER を ' + ver + ' にしました');
