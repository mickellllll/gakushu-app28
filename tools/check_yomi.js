/* まなびチェック 読み・語尾の重なりの点検（2027-01-02。毎月の問題点検で使う）
   使い方：ローカルで python3 -m http.server 8779 を動かしてから node tools/check_yomi.js
   選択肢を「ふりがなの読み」にそろえたとき同じになるもの（漢字ちがいの同じ読み）と、語尾（する・こと など）だけちがうものを挙げる。
   同音異義語・同訓異字を問う問題（国語の漢字・言葉）や、英語の書き方（大文字・小文字）の問題は、同じ読みになるのが正しいので、人が見て判断する。 */
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'}); const p=await b.newPage();
 await p.goto('http://localhost:8779/index.html'); await p.waitForTimeout(2500);
 const res = await p.evaluate(async()=>{
  const out=[]; let n=0;
  function rd(h){ return String(h).replace(/<ruby>([^<]*)<rt>([^<]*)<\/rt><\/ruby>/g,'$2').replace(/<[^>]+>/g,'').replace(/[\s　]/g,'').replace(/[Ａ-Ｚａ-ｚ０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/[ァ-ン]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)); }
  function base(s){ return s.replace(/(すること|すること。|こと|する|した|します|である|です|。|、|「|」)$/g,'').replace(/(すること|こと|する|した|します|である|です|。)$/g,''); }
  function chk(subj,u,lab,q){ n++; const ch=q.choices||[]; const r=ch.map(rd), bb=r.map(base);
    for(let i=0;i<ch.length;i++) for(let j=i+1;j<ch.length;j++){
      if(r[i]===r[j]) out.push([subj,u,lab,'同じ読み',rd(q.q).slice(0,40),r[i]]);
      else if(bb[i]===bb[j] && bb[i].length>0) out.push([subj,u,lab,'語尾ちがい',rd(q.q).slice(0,40),r[i]+' / '+r[j]]);
    } }
  const subs = Object.keys(DATA);
  for(const s of subs){ const d=DATA[s]; if(!d.units) continue;
    for(const u of d.units){ const lv = u.levels || [{id:'-',questions:u.questions,hardQuestions:u.hardQuestions}];
      for(const l of lv){ for(const arr of [l.questions||[], l.hardQuestions||[]]) for(const q of arr){
        if(q.isTemplate||typeof q.generate==='function'){ for(let k=0;k<30;k++){ try{ chk(s,u.id,l.id,q.generate()); }catch(e){} } }
        else chk(s,u.id,l.id,q); } } } }
  return {n, out};
 });
 console.log('checked',res.n,'flags',res.out.length);
 const seen=new Set(); for(const o of res.out){ const k=o.join('|'); if(seen.has(k)) continue; seen.add(k); console.log(o.join(' | ')); }
 await b.close(); })();
