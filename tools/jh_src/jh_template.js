/* 中学（岡山県の公立高校入試に向けた5教科）— まなびチェック
   ・index.html の mcZoneData を呼ぶ。教科のIDは index.html の ZONE_SUBJECTS と同じ（jh_eigo / jh_kokugo / jh_sugaku / jh_rika / jh_shakai）。
   ・どの問題にも学年の目安（cat に「中1」などを入れる）をつける。
   ・単語・熟語の選び方と並べ方は自作（市販の単語帳をまねない）。学年は教科書でよく出てくる時期の目安。
   ・このファイルは tools/jh_src/build_jh.py が単語リストから作る（リストを直したら作り直す）。
   ・中身を足したら、index.html の ZONE_SUBJECTS のその教科に ready:true をつけ、node tools/data_ver.js を実行する。 */
(function(){
  var POS = { "名":"名詞", "動":"動詞", "形":"形容詞", "副":"副詞", "前":"前置詞", "接":"接続詞", "代":"代名詞", "助":"助動詞", "疑":"疑問詞" };
  var W = { 1: /*W1*/, 2: /*W2*/, 3: /*W3*/ };
  var IDIOMS = /*ID*/;
  var BUNPO = /*BP*/;
  var NARABE = /*NB*/;
  var KANJI = /*KJ*/;
  var GOKU = /*GK*/;
  var KBUNPO = /*KB*/;
  var KOTEN = /*KT*/;
/*MATH*/
  var RIKA = /*RK*/;
  var SHAKAI = /*SK*/;
/*TERMS*/
/*RCALC*/
  /* つづりのにた語（作るときに計算ずみ） */
  var SIM = /*SIM*/;
  /* 意味が重なる語（どちらを選んでも正解になりうる）は、たがいに誤答にしない */
  var SYN = [["fine","energetic"],["valuable","worth","precious"],["important","essential","necessary"],["big","large","huge"],["small","little","tiny"],["amazing","wonderful","fantastic","great"],["clever","smart","wise","intelligent","bright"],["gentle","kind"],["choose","select","pick"],["trust","believe"],["hope","wish","want"],["need","require"],["keep","preserve","save"],["get","gain","receive"],["finish","complete"],["attend","join","participate"],["reply","answer"],["shout","scream","cry"],["hurry","rush"],["cure","treat"],["destroy","break","damage"],["stare","watch","look","see"],["guess","suppose","imagine"],["learn","study"],["teach","educate","train"],["make","produce","build"],["tell","inform"],["rest","relax"],["sleep","nap"],["journey","trip","tour","travel"],["path","road","street","way"],["problem","trouble"],["opinion","view"],["aim","purpose","goal"],["ability","skill","talent"],["data","information"],["nation","country"],["lady","woman"],["picture","photo"],["sound","noise"],["stone","rock"],["wood","tree"],["meal","food","dish"],["glass","cup"],["immediately","soon","quickly"],["finally","eventually"],["big","large"],["glad","happy"],["begin","start"],["hear","listen"],["see","look","watch"],["say","tell","speak","talk"],["trip","travel"],["shop","store"],["road","street","way"],["fast","quick"],["end","finish"],["close","shut"],["sick","ill"],["gift","present"],["mistake","error"],["like","prefer","love"],["have","hold","keep"],["get","arrive","reach"],["learn","remember"],["high","expensive"],["old","ancient"],["strong","powerful"],["special","unique"],["equal","fair"],["true","real"],["purpose","goal"],["ability","skill"],["climate","weather"],["price","value"],["sky","space"],["help 人 with 〜","help 人 〜"],["be full of 〜","be filled with 〜"],["come back","come home","go home","get home"],["at last","in the end","finally"],["wake up","get up"],["be similar to 〜","look like 〜"],["by oneself","for oneself"],["Why not?","Sounds good.","That's right."],["Could you 〜?","Will you 〜?"],["reach","arrive"],["realize","notice"],["discover","find"],["create","make"],["maybe","perhaps","probably"],["though","although"],
    ["get to 〜","arrive at 〜"],["each other","one another"],["at last","finally"],["some day","someday"],["a lot of 〜","a number of 〜"],["such as 〜","for example"]];
  function synOf(a, b){ for(var i=0;i<SYN.length;i++){ if(SYN[i].indexOf(a)>=0 && SYN[i].indexOf(b)>=0) return true; } return false; }
  function parseW(t, g){ return t.split("\n").map(function(l){ var p = l.split("|"); return { w:p[0], p:p[1], m:p[2], f:p[3]||"", g:g }; }); }
  function parseI(t){ return t.split("\n").filter(function(l){ return l && l.charAt(0)!=="#"; }).map(function(l){ var p = l.split("|"); return { g:Number(p[0]), w:p[1], p:"熟", m:p[2], f:"", g2:Number(p[0]) }; }); }
  /* 意味を、くらべるための小さなまとまりに分ける（かっこの中は補足なので除く） */
  function toks(m){ return String(m).replace(/（[^）]*）/g, "").split(/[・、]/).map(function(s){ return s.replace(/^〜/, "").trim(); }).filter(Boolean); }
  var TOKC = {};
  function tk(m){ return TOKC[m] || (TOKC[m] = toks(m)); }
  function overlap(a, b){
    var A = tk(a), B = tk(b);
    for(var i=0;i<A.length;i++) for(var j=0;j<B.length;j++){
      var x = A[i], y = B[j];
      if(x===y) return true;
      if(x.length>=2 && y.length>=2 && (x.indexOf(y)>=0 || y.indexOf(x)>=0)) return true;
    }
    return false;
  }
  var SYNIX = {};
  SYN.forEach(function(g, gi){ g.forEach(function(w){ (SYNIX[w] = SYNIX[w] || []).push(gi); }); });
  function synOf2(a, b){ var A = SYNIX[a], B = SYNIX[b]; if(!A || !B) return false; for(var i=0;i<A.length;i++) if(B.indexOf(A[i])>=0) return true; return false; }
  function lev(a, b){ a = a.toLowerCase(); b = b.toLowerCase(); var d = []; for(var i=0;i<=a.length;i++){ d[i] = [i]; } for(var j=1;j<=b.length;j++) d[0][j] = j;
    for(i=1;i<=a.length;i++) for(j=1;j<=b.length;j++) d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)); return d[a.length][b.length]; }
  function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j = Math.floor(Math.random()*(i+1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* 誤答を n こ選ぶ：同じ品詞・同じ学年から先に。意味が重なるもの・同じつづり・同じ意味の文字は使わない */
  function okFor(d, it, out, usedW, usedM){
    if(usedW[d.w.toLowerCase()] || usedM[d.m]) return false;
    if(overlap(d.m, it.m) || synOf2(d.w, it.w)) return false;
    for(var k=0;k<out.length;k++){ if(overlap(out[k].m, d.m) || synOf2(out[k].w, d.w)) return false; }
    return true;
  }
  function pickDist(it, pools, n){
    var out = [], usedW = {}, usedM = {};
    usedW[it.w.toLowerCase()] = 1; usedM[it.m] = 1;
    function take(d){ out.push(d); usedW[d.w.toLowerCase()] = 1; usedM[d.m] = 1; }
    for(var k=0;k<pools.length && out.length<n;k++){
      var c = pools[k]; if(!c.length) continue;
      // まずランダムに数十回ためす（速い）→ たりなければ全部を順に見る
      for(var t=0;t<40 && out.length<n;t++){ var d = c[Math.floor(Math.random()*c.length)]; if(okFor(d, it, out, usedW, usedM)) take(d); }
      if(out.length<n){ var start = Math.floor(Math.random()*c.length); for(var i=0;i<c.length && out.length<n;i++){ var d2 = c[(start+i)%c.length]; if(okFor(d2, it, out, usedW, usedM)) take(d2); } }
    }
    return out;
  }
  function posName(it){ return it.p==="熟" ? "熟語" : (POS[it.p] || ""); }
  function confuse(it, all, dist){
    var g = SYNIX[it.w];
    if(g){
      var mate = null;
      for(var gi=0; gi<g.length && !mate; gi++){ SYN[g[gi]].forEach(function(w){ if(!mate && w!==it.w){ var f = all.filter(function(o){ return o.w===w && o.p===it.p; })[0]; if(f) mate = f; } }); }
      if(mate) return "にた意味の「" + mate.w + "」（" + mate.m + "）と意味がにているので、使い分けに注意しよう。";
    }
    if(it.p !== "熟"){
      var sm = SIM[it.w];
      if(sm) return "「" + sm[0] + "」（" + sm[1] + "）とつづりがにているので注意しよう。";
    }
    var d = dist[0];
    return d ? "選択肢の「" + d.w + "」は「" + d.m + "」という意味。区別して覚えよう。" : "";
  }
  function mkQs(it, all, pools, gradeLabel, catLabel){
    var qs = [];
    var idp = (it.p==="熟" ? "jhi:" : "jhw:") + it.w + "|" + it.p;
    var why = "「" + it.w + "」は" + posName(it) + "で、「" + it.m + "」という意味。" + (it.f ? "（" + it.f + "）" : "");
    // 英語 → 日本語
    var d1 = pickDist(it, pools, 7);
    if(d1.length === 7){
      qs.push({ grp: idp, id: idp + ":ej", cat: gradeLabel + " " + catLabel, q: "<b class=\"jh-en\">" + it.w + "</b>（" + posName(it) + "）の意味は？",
        choices: [it.m].concat(d1.map(function(d){ return d.m; })), answer: 0,
        explain: why + confuse(it, all, d1),
        mh: [null].concat(d1.map(function(d){ return "「" + d.m + "」は「" + d.w + "」の意味です。"; })) });
    }
    // 日本語 → 英語
    var d2 = pickDist(it, pools, 7);
    if(d2.length === 7){
      qs.push({ grp: idp, id: idp + ":je", cat: gradeLabel + " " + catLabel, q: "「" + it.m + "」（" + posName(it) + "）を英語で言うと？",
        choices: [it.w].concat(d2.map(function(d){ return d.w; })), answer: 0,
        explain: why + confuse(it, all, d2),
        mh: [null].concat(d2.map(function(d){ return "「" + d.w + "」は「" + d.m + "」という意味です。"; })) });
    }
    return qs;
  }
  var CIRC = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳㉑㉒㉓㉔㉕㉖㉗㉘㉙㉚";
  /* 区切る（さいごの区切りが小さすぎるときは、1つ前の区切りに入れる） */
  function chunks(arr, size){ var out = []; for(var i=0;i<arr.length;i+=size) out.push(arr.slice(i, i+size)); if(out.length>1 && out[out.length-1].length < size*0.4){ var t = out.pop(); out[out.length-1] = out[out.length-1].concat(t); } return out; }

  // ---- 英単語 ----
  var WALL = [].concat(parseW(W[1],1), parseW(W[2],2), parseW(W[3],3));
  var POOLC = {}, FN = "前接疑副代助";
  function poolsFor(p, g){
    var key = p + g; if(POOLC[key]) return POOLC[key];
    var same = WALL.filter(function(o){ return o.p===p && o.g===g; });
    var other = WALL.filter(function(o){ return o.p===p && o.g!==g; });
    var fn = FN.indexOf(p)>=0 ? WALL.filter(function(o){ return FN.indexOf(o.p)>=0 && o.p!==p; }) : [];
    return (POOLC[key] = [same, other, fn]);
  }
  var units = [];
  var SKIP_VOCAB = true;   /* 2026-12-27 単語・熟語は eitango/ に一本化したので、ここでは作らない（リストは新コースのステージづくりに使う） */
  [1,2,3].forEach(function(g){
    if(SKIP_VOCAB) return;
    var list = WALL.filter(function(x){ return x.g===g; });
    var levels = chunks(list, 50).map(function(ch, ci){
      var qs = [];
      ch.forEach(function(it){
        qs = qs.concat(mkQs(it, WALL, poolsFor(it.p, g), "中" + g, "英単語（" + POS[it.p] + "）"));
      });
      var from = ci*50 + 1, to = ci*50 + ch.length;
      var pc = {}; ch.forEach(function(it){ pc[POS[it.p]] = (pc[POS[it.p]]||0) + 1; });
      return { id: "w" + g + "_" + (ci+1), name: CIRC.charAt(ci) + " No." + from + "〜" + to,
        master: true, note: Object.keys(pc).map(function(k){ return k + pc[k]; }).join("・"), questions: qs };
    });
    units.push({ id: "jh_tango" + g, name: "英単語（中" + g + "）", levelNote: list.length + "語・50語ずつの区切り（英語→日本語／日本語→英語）", levels: levels });
  });

  // ---- 英熟語 ----
  var IALL = parseI(IDIOMS);
  var ipools = {}; [1,2,3].forEach(function(g){ ipools[g] = [IALL.filter(function(o){ return o.g===g; }), IALL.filter(function(o){ return o.g!==g; })]; });
  [1,2,3].forEach(function(g){
    if(SKIP_VOCAB) return;
    var list = IALL.filter(function(x){ return x.g===g; });
    var levels = chunks(list, 35).map(function(ch, ci){
      var qs = [];
      ch.forEach(function(it){
        qs = qs.concat(mkQs(it, IALL, ipools[g], "中" + g, "英熟語"));
      });
      var from = ci*35 + 1, to = ci*35 + ch.length;
      return { id: "i" + g + "_" + (ci+1), name: CIRC.charAt(ci) + " No." + from + "〜" + to, master: true, questions: qs };
    });
    units.push({ id: "jh_jukugo" + g, name: "英熟語（中" + g + "）", levelNote: list.length + "こ（熟語→意味／意味→熟語）", levels: levels });
  });


  // ---- 重要構文（文法事項ごとの穴うめ・8択） ----
  function formsA(f){ // 原形,三単現,過去形,過去分詞,ing形
    return [f[0], f[1], f[2], f[4], "to " + f[0], "is " + f[4], "was " + f[3], "has " + f[3]];
  }
  var GR = {}, GRORDER = [];
  (function(){
    var cur = null;
    BUNPO.split("\n").forEach(function(l){
      if(!l || l.charAt(0)==="#") return;
      if(l.indexOf("@ ")===0){ var p = l.slice(2).split("|"); cur = { g:Number(p[0]), name:p[1], id:p[2], why:"", trap:"", qs:[] }; GR[cur.id] = cur; GRORDER.push(cur); return; }
      if(l.indexOf("!why=")===0){ cur.why = l.slice(5); return; }
      if(l.indexOf("!trap=")===0){ cur.trap = l.slice(6); return; }
      var f = l.split("|");
      var ans = f[2], wr;
      if(f[3].indexOf("@A:")===0){ wr = formsA(f[3].slice(3).split(",")).filter(function(x){ return x!==ans; }); }
      else wr = f[3].split(",");
      cur.qs.push({ en:f[0], ja:f[1], ans:ans, wr:wr, note:f[4]||"" });
    });
  })();
  function grQuestions(gr){
    return gr.qs.map(function(x, i){
      var filled = x.en.replace("___", "<u>" + x.ans + "</u>");
      return { id: "jhg:" + gr.id + ":" + (i+1), cat: "中" + gr.g + " 重要構文（" + gr.name + "）",
        q: "（　）に入る語句を選ぼう。<br><span class=\"jh-en\">" + x.en.replace("___", "（　　）") + "</span><br><small>" + x.ja + "</small>",
        choices: [x.ans].concat(x.wr), answer: 0,
        explain: "正しい文：" + filled + "（" + x.ja + "）" + (x.note ? x.note : "") + "<br>きまり：" + gr.why + "<br>まちがえやすい点：" + gr.trap };
    });
  }
  // ---- 並べかえ（2つの位置の語句の組み合わせを選ぶ・4択） ----
  var NB = NARABE.split("\n").filter(function(l){ return l && l.charAt(0)!=="#"; }).map(function(l){ var p = l.split("|"); return { g:Number(p[0]), ja:p[1], pre:p[2], ch:p[3].split(" / ").map(function(x){ return x.trim(); }), post:p[4], point:p[5] }; });
  var ORD = ["1番目","2番目","3番目","4番目","5番目","6番目"];
  function nbQuestions(g){
    var out = [];
    NB.filter(function(x){ return x.g===g; }).forEach(function(x, k){
      var n = x.ch.length;
      var shown = x.ch.slice().sort(function(a,b){ return a.toLowerCase() < b.toLowerCase() ? -1 : 1; });
      var full = (x.pre ? x.pre + " " : "") + x.ch.join(" ") + (/^[?.!,]/.test(x.post) ? "" : " ") + x.post;
      var asks = n>=4 ? [[1, n-1], [0, n-2]] : [[0, 2], [1, 2]];
      asks.forEach(function(ps, j){
        var a = x.ch[ps[0]], b = x.ch[ps[1]];
        var right = a + "　―　" + b;
        var pool = [];
        for(var i1=0;i1<n;i1++) for(var i2=0;i2<n;i2++){ if(i1===i2) continue; var c = x.ch[i1] + "　―　" + x.ch[i2]; if(c!==right && pool.indexOf(c)<0) pool.push(c); }
        var swap = b + "　―　" + a;
        var wrong = [swap].concat(shuffle(pool.filter(function(c){ return c!==swap; }))).slice(0,3);
        out.push({ id: "jhn:" + g + ":" + (k+1) + ":" + j, cat: "中" + g + " 並べかえ",
          q: "日本語に合うように（　）内の語句を並べかえたとき、<b>" + ORD[ps[0]] + "と" + ORD[ps[1]] + "</b>にくる語句の組み合わせは？<br><small>" + x.ja + "</small><br><span class=\"jh-en\">" + (x.pre ? x.pre + " " : "") + "（ " + shown.join(" / ") + " ）" + (/^[?.!,]/.test(x.post) ? "" : " ") + x.post + "</span>",
          choices: [right].concat(wrong), answer: 0,
          explain: "正しい文：" + full + "（" + x.ja + "）<br>きまり：" + x.point + "<br>まちがえやすい点：日本語の順番のまま並べると英語の語順とずれる。英語では主語と動詞が先にきて、くわしい説明はうしろにつく。" });
      });
    });
    return out;
  }
  [1,2,3].forEach(function(g){
    var levels = GRORDER.filter(function(gr){ return gr.g===g; }).map(function(gr){ return { id: gr.id, name: gr.name, questions: grQuestions(gr) }; });
    levels.push({ id: "nb" + g, name: "並べかえ（中" + g + "のまとめ）", note: "2つの位置の語句の組み合わせを選ぶ", questions: nbQuestions(g) });
    units.push({ id: "jh_kobun" + g, name: "重要構文・並べかえ（中" + g + "）", levelNote: (levels.length-1) + "つの文法事項と並べかえ（日本語の意味に合う語句を選ぶ）", levels: levels });
  });

  // ======== 中学国語 ========
  var kunits = [];
  var GC = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳";
  function hk(s){ return String(s).replace(/[ぁ-ゖ]/g, function(c){ return String.fromCharCode(c.charCodeAt(0)+0x60); }); }
  function kTrap(x){
    var i = x.w.indexOf(x.k), sg = x.seg[i] || "";
    var onTxt = x.on.length ? "音読みは「" + x.on.join("・") + "」" : "";
    var kunTxt = x.kun.length ? "、訓読みは「" + x.kun.join("・") + "」" : "";
    var t = "「" + x.k + "」は中学で習う漢字。" + onTxt + kunTxt + "。";
    var sp = "";
    x.seg.forEach(function(g, j){ if(/っ$/.test(g)) sp = "「" + x.w.charAt(j) + "」は、ここでは小さい「っ」になって「" + g + "」と読む。"; });
    if(!sp){ x.seg.forEach(function(g, j){ if(j>0 && /^[がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ]/.test(g)) sp = "「" + x.w.charAt(j) + "」は、ここでは濁って「" + g + "」と読む。"; }); }
    if(x.ok) return t + "まちがえやすい点：送りがな「" + x.ok + "」の前の「" + x.k + "」を「" + x.seg[0] + "」と読む。送りがなまで正しく覚えよう。";
    return t + (sp ? "まちがえやすい点：" + sp : "まちがえやすい点：同じ字でも熟語によって読み方がかわる。一字ずつの読みをつなげて「" + x.seg.join("＋") + "」と読む。");
  }
  function kLevels(kind){
    var out = [];
    [1,2,3].forEach(function(g){
      var list = KANJI.filter(function(x){ return x.g===g; });
      chunks(list, 50).forEach(function(ch, ci){
        var qs = ch.map(function(x){
          if(kind==="yomi"){
            return { id:"jhk:y:" + x.w, cat:"中" + g + " 漢字の読み", q:"――線の漢字の読みは？<br><span class=\"jh-kj\"><u>" + x.w + "</u></span>",
              choices:[x.r].concat(x.rw.slice(0,7)), answer:0,
              explain:"「" + x.w + "」は「" + x.r + "」と読む。" + kTrap(x) };
          }
          return { id:"jhk:k:" + x.w, cat:"中" + g + " 漢字の書き", q:"カタカナを漢字に直すと？<br><span class=\"jh-kj\">" + kkana(x) + "</span>",
            choices:[x.w].concat(x.ww.slice(0,7)), answer:0,
            explain:"「" + kkana(x) + "」は「" + x.w + "」と書く。ほかの選択肢は、同じ読みをもつ別の漢字を使ったまちがい。「" + x.k + "」（" + (x.kun.length ? "訓読み：" + x.kun[0] : "音読み：" + x.on.join("・")) + "）の字の形と意味をセットで覚えよう。" };
        });
        out.push({ id:"k" + kind + g + "_" + (ci+1), name:"中" + g + "の目安 " + GC.charAt(ci) + "（" + ch.length + "語）", master:true, questions:qs });
      });
    });
    return out;
  }
  // 送りがなのある語（x.ok）は、送りがなをひらがなのまま出す（例：アツカう）
  function kkana(x){ return x.ok ? hk(x.r.slice(0, x.r.length - x.ok.length)) + x.ok : hk(x.r); }
  kunits.push({ id:"jhk_yomi", name:"漢字の読み（中学で習う漢字）", levelNote:KANJI.length + "語・中学で習う漢字を1字ずつ使った熟語（学年はよく使われる順の目安）", levels:kLevels("yomi") });
  kunits.push({ id:"jhk_kaki", name:"漢字の書き（中学で習う漢字）", levelNote:KANJI.length + "語・同じ読みの別の漢字とまちがえないように", levels:kLevels("kaki") });
  // 文の中で読み書きする漢字（2026-12-28）：熟語のしくみで作れなかった字（芋・扱う・誰 など）。元は jh_kanji2.txt（build_kanji2.py）
  var KANJI2 = /*KJ2*/;
  function k2Levels(kind){
    var out = [];
    [1,2,3].forEach(function(g){
      var list = KANJI2.filter(function(x){ return x.g===g; });
      chunks(list, 50).forEach(function(ch, ci){
        var qs = ch.map(function(x){
          var info = "「" + x.k + "」は中学で習う漢字。";
          if(kind==="yomi") return { id:"jhk2:y:" + x.k, cat:"中" + g + " 漢字の読み（文）", q:"――線の読みは？<br><span class=\"jh-kj\" style=\"font-size:22px\">" + x.s.replace(/【(.+?)】/, "<u>$1</u>") + "</span>",
            choices:[x.r].concat(x.rw.slice(0,7)), answer:0,
            explain:"「" + x.w + "」は「" + x.r + "」と読む。" + info + "まちがえやすい点：読みが1字ちがうだけの選択肢が多い。文の意味に合う語を思いうかべて、" + (x.w.length > 1 && /[ぁ-ん]/.test(x.w) ? "送りがなまでふくめて" : "") + "正しく読もう。" };
          return { id:"jhk2:k:" + x.k, cat:"中" + g + " 漢字の書き（文）", q:"（　）のカタカナを漢字に直すと？<br><span class=\"jh-kj\" style=\"font-size:22px\">" + x.s.replace(/【(.+?)】/, "（" + x.d + "）") + "</span>",
            choices:[x.w].concat(x.ww.slice(0,7)), answer:0,
            explain:"「" + x.d + "」は「" + x.w + "」と書く。" + info + "ほかの選択肢は、同じ読みや同じ部首の別の字を使ったまちがい。字の形と意味をセットで覚えよう。" };
        });
        out.push({ id:"k2" + kind + g + "_" + (ci+1), name:"中" + g + "の目安" + (ci ? " " + GC.charAt(ci) : "") + "（" + ch.length + "語）", master:true, questions:qs });
      });
    });
    return out;
  }
  kunits.push({ id:"jhk2_yomi", name:"漢字の読み（文の中で）", levelNote:KANJI2.length + "語・熟語にしにくい中学の漢字を、文の中で読む", levels:k2Levels("yomi") });
  kunits.push({ id:"jhk2_kaki", name:"漢字の書き（文の中で）", levelNote:KANJI2.length + "語・熟語にしにくい中学の漢字を、文の中で書く", levels:k2Levels("kaki") });
  // ---- 語句 ----
  var GK = { 慣:[], こ:[], 四:[], 故:[] }, RUI = [], TAI = [];
  GOKU.split("\n").forEach(function(l){
    if(!l || l.charAt(0)==="#") return;
    var p = l.split("|");
    if(p[0]==="類") RUI.push({ g:Number(p[1]), ws:p[2].split(",") });
    else if(p[0]==="対") TAI.push({ g:Number(p[1]), a:p[2], b:p[3] });
    else GK[p[0]].push({ g:Number(p[1]), w:p[2], m:p[3] });
  });
  var GKSYN = [["猿も木から落ちる","弘法にも筆の誤り"],["二兎を追う者は一兎をも得ず","あぶはち取らず"],["ぬかにくぎ","のれんに腕押し","焼け石に水"],["歯が立たない","手が出ない","手を焼く"],["石の上にも三年","七転び八起き"],["十人十色","千差万別"],["右往左往","東奔西走"],["ぬれ手で粟","漁夫の利"],["頭が下がる","一目置く"],["図に乗る","鼻が高い"],["舌を巻く","息をのむ","耳を疑う"],["さじを投げる","音を上げる"],["目に余る","言語道断"],["五十歩百歩","月とすっぽん"]];
  function gkSyn(a, b){ return GKSYN.some(function(g){ return g.indexOf(a)>=0 && g.indexOf(b)>=0; }); }
  var GKNAME = { 慣:"慣用句", こ:"ことわざ", 四:"四字熟語", 故:"故事成語" };
  function gkPick(it, pool, n){
    var c = shuffle(pool.filter(function(o){ return o.w!==it.w && !gkSyn(o.w, it.w) && !overlap(o.m, it.m); })), out = [];
    for(var i=0;i<c.length && out.length<n;i++){ if(!out.some(function(o){ return gkSyn(o.w, c[i].w); })) out.push(c[i]); }
    return out;
  }
  Object.keys(GKNAME).forEach(function(key){
    var all = GK[key], nm = GKNAME[key];
    var levels = [1,2,3].map(function(g){
      var qs = [];
      all.filter(function(x){ return x.g===g; }).forEach(function(x){
        var mate = null; GKSYN.forEach(function(gr){ if(gr.indexOf(x.w)>=0) gr.forEach(function(w){ if(w!==x.w && !mate){ [].concat(GK.慣,GK.こ,GK.四,GK.故).forEach(function(o){ if(o.w===w) mate = o; }); } }); });
        var trap = mate ? "にた意味の「" + mate.w + "」（" + mate.m + "）もいっしょに覚えよう。" : "言葉の表面の意味（文字どおりの意味）ではなく、全体で表す意味をつかもう。";
        var d1 = gkPick(x, all, 3), d2 = gkPick(x, all, 3);
        if(d1.length===3) qs.push({ grp:"gk:" + key + ":" + x.w, id:"jhgk:" + key + ":" + x.w + ":m", cat:"中" + g + " " + nm, q:"「" + x.w + "」の意味として正しいものは？", choices:[x.m].concat(d1.map(function(d){ return d.m; })), answer:0,
          explain:"「" + x.w + "」は「" + x.m + "」という意味の" + nm + "。まちがえやすい点：" + trap });
        if(d2.length===3) qs.push({ grp:"gk:" + key + ":" + x.w, id:"jhgk:" + key + ":" + x.w + ":w", cat:"中" + g + " " + nm, q:"「" + x.m + "」という意味の" + nm + "は？", choices:[x.w].concat(d2.map(function(d){ return d.w; })), answer:0,
          explain:"「" + x.w + "」は「" + x.m + "」という意味。まちがえやすい点：" + trap });
      });
      return { id:"gk_" + key + g, name:"中" + g + "の目安", questions:qs };
    }).filter(function(l){ return l.questions.length >= 8; });
    kunits.push({ id:"jhgk_" + key, name:nm, levelNote:all.length + "こ（意味を選ぶ／言葉を選ぶ）", levels:levels });
  });

  // ---- 文法 ----
  var KSET = { HINSHI:["名詞","動詞","形容詞","形容動詞","副詞","連体詞","接続詞","感動詞","助動詞","助詞"], KEI:["未然形","連用形","終止形","連体形","仮定形","命令形","已然形","語幹"], SHU:["五段活用","上一段活用","下一段活用","カ行変格活用","サ行変格活用","上二段活用","下二段活用","ラ行変格活用"], SEIBUN:["主語","述語","修飾語","接続語","独立語","並立の関係","補助の関係","主・述の関係"], KEIGO:["尊敬語","謙譲語","丁寧語","美化語"] };
  /* 選択肢は8つ（敬語は4つ）にそろえる。足した「已然形・語幹」「上二段・下二段・ラ行変格（古文の活用）」「並立・補助・主述の関係（文節どうしの関係）」「美化語」は、ここで出す問題ではどれも正解にならない */
  function kbMark(t){ return esc2(t).replace(/\[(.+?)\]/g, '<u class="kb-u">$1</u>'); }
  function esc2(t){ return String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;"); }
  (function(){
    var groups = [], cur = null;
    KBUNPO.split("\n").forEach(function(l){
      if(!l || l.charAt(0)==="#") return;
      if(l.indexOf("@ ")===0){ var p = l.slice(2).split("|"); cur = { g:Number(p[0]), name:p[1], id:p[2], set:p[3], why:"", trap:"", qs:[] }; groups.push(cur); return; }
      if(l.indexOf("!why=")===0){ cur.why = l.slice(5); return; }
      if(l.indexOf("!trap=")===0){ cur.trap = l.slice(6); return; }
      var f = l.split("|"); cur.qs.push({ t:f[0], a:f[1], wr:f[2] ? f[2].split(",") : null, note:f[3]||"" });
    });
    [1,2,3].forEach(function(g){
      var levels = groups.filter(function(x){ return x.g===g; }).map(function(gr){
        var qs = gr.qs.map(function(x, i){
          var ch;
          if(gr.set==="FREE") ch = [x.a].concat(x.wr);
          else if(gr.set==="HINSHI") ch = [x.a].concat(shuffle(KSET.HINSHI.filter(function(c){ return c!==x.a; })).slice(0,7));
          else ch = [x.a].concat(KSET[gr.set].filter(function(c){ return c!==x.a; }));
          var ask = /\[/.test(x.t) ? (gr.set==="FREE" && /識別/.test(gr.name) ? "――線の言葉の説明として正しいものは？" : gr.set==="FREE" ? "――線の言葉の意味は？" : "――線の言葉にあてはまるものは？") : "";
          return { id:"jhkb:" + gr.id + ":" + (i+1), cat:"中" + g + " 文法（" + gr.name + "）", q:(ask ? ask + "<br>" : "") + '<span class="jh-kb">' + kbMark(x.t) + "</span>", choices:ch, answer:0,
            explain:"答え：" + x.a + "。" + (x.note ? x.note : "") + "<br>きまり：" + gr.why + "<br>まちがえやすい点：" + gr.trap };
        });
        return { id:gr.id, name:gr.name, questions:qs };
      });
      if(levels.length) kunits.push({ id:"jhkb_" + g, name:"文法（中" + g + "の目安）", levelNote:levels.map(function(l){ return l.name.replace(/（.*）/,""); }).join("・"), levels:levels });
    });
  })();
  // ---- 古典 ----
  (function(){
    var sec = null, KANA = [], KOGO = [], KAKARI = [], KANBUN = [];
    KOTEN.split("\n").forEach(function(l){
      if(!l || l.charAt(0)==="#") return;
      var m = l.match(/^\[(.+)\]$/); if(m){ sec = m[1]; return; }
      var f = l.split("|");
      if(sec==="かな") KANA.push({ k:f[0], a:f[1], wr:f[2].split(","), why:f[3] });
      else if(sec==="古語") KOGO.push({ w:f[0], m:f[1], g:Number(f[2]) });
      else if(sec==="係り") KAKARI.push({ q:f[0], a:f[1], wr:f[2].split(","), why:f[3] });
      else if(sec==="漢文") KANBUN.push({ g:Number(f[0]), src:f[1], yomi:f[2], why:f[3] });
    });
    var lv = [];
    lv.push({ id:"kt_kana", name:"歴史的仮名遣い", questions: KANA.map(function(x, i){ return { id:"jhkt:kana:" + i, cat:"中1 古典（歴史的仮名遣い）", q:"「" + x.k + "」を現代仮名遣いに直すと？", choices:[x.a].concat(x.wr), answer:0,
      explain:"「" + x.k + "」は「" + x.a + "」。きまり：" + x.why + "<br>まちがえやすい点：語の頭の「は・ひ・ふ・へ・ほ」はそのまま。「アウ・イウ・エウ」は「オー・ユー・ヨー」の音になる。" }; }) });
    var kq = [];
    KOGO.forEach(function(x){
      var pool = KOGO.filter(function(o){ return o.w!==x.w && !overlap(o.m, x.m); });
      var d1 = shuffle(pool.slice()).slice(0,3), d2 = shuffle(pool.slice()).slice(0,3);
      var trap = "今の言葉と同じ形でも、意味がちがう古語に注意（例：「うつくし」は「かわいらしい」、「ありがたし」は「めったにない」）。";
      kq.push({ grp:"kogo:" + x.w, id:"jhkt:kogo:" + x.w + ":m", cat:"中" + x.g + " 古典（古語の意味）", q:"古語「" + x.w + "」の意味は？", choices:[x.m].concat(d1.map(function(d){ return d.m; })), answer:0, explain:"「" + x.w + "」は「" + x.m + "」という意味。まちがえやすい点：" + trap });
      kq.push({ grp:"kogo:" + x.w, id:"jhkt:kogo:" + x.w + ":w", cat:"中" + x.g + " 古典（古語の意味）", q:"「" + x.m + "」という意味の古語は？", choices:[x.w].concat(d2.map(function(d){ return d.w; })), answer:0, explain:"「" + x.m + "」は古語で「" + x.w + "」。まちがえやすい点：" + trap });
    });
    lv.push({ id:"kt_kogo", name:"重要古語の意味", questions:kq });
    lv.push({ id:"kt_kakari", name:"係り結び", questions: KAKARI.map(function(x, i){ return { id:"jhkt:kakari:" + i, cat:"中2 古典（係り結び）", q:x.q, choices:[x.a].concat(x.wr), answer:0,
      explain:"答え：" + x.a + "。" + x.why + "<br>まちがえやすい点：「こそ」だけが已然形で結ぶ。ほかの係助詞（ぞ・なむ・や・か）は連体形。" }; }) });
    var MK = { "レ":"㆑", "一":"㆒", "二":"㆓", "三":"㆔", "上":"㆖", "下":"㆘" };
    function kbOrder(src){
      var toks = src.split(/\s+/).map(function(t){ var mm = t.match(/^(.)(\*?)([レ一二三上中下]*)$/); return { c:mm[1], skip:!!mm[2], m:mm[3] }; });
      var out = [], re = [], hold = {};
      function readOne(t){ if(!t.skip) out.push(t.c); }
      function flushRe(){ while(re.length) readOne(re.pop()); }
      function readHeld(key){ var h = hold[key]; if(!h) return; delete hold[key]; readOne(h.t); while(h.re.length) readOne(h.re.pop()); afterGroup(h.t.m.replace("レ","")); }
      function afterGroup(m){ if(m==="二") readHeld("三"); if(m==="中") readHeld("下"); }
      toks.forEach(function(t){
        var m = t.m;
        if(m==="レ"){ re.push(t); return; }
        if(m==="二"||m==="三"||m==="中"||m==="下"){ hold[m] = { t:t, re:re.splice(0) }; return; }
        readOne(t); flushRe();
        if(m==="一") readHeld("二"); if(m==="上") readHeld("中") || readHeld("下");
        if(m==="上" && hold["下"]) readHeld("下");
      });
      return { toks:toks, order:out };
    }
    var kb = [];
    KANBUN.forEach(function(x, i){
      var r = kbOrder(x.src);
      var shown = r.toks.map(function(t){ return t.c + (t.m ? '<sub class="kbn">' + t.m.split("").map(function(c){ return MK[c]||c; }).join("") + "</sub>" : ""); }).join("");
      var right = r.order.join("→");
      var plain = r.toks.filter(function(t){ return !t.skip; }).map(function(t){ return t.c; });
      var cands = [plain.join("→"), plain.slice().reverse().join("→")];
      for(var k=0;k<plain.length-1;k++){ var a = r.order.slice(); var tmp = a[k]; a[k] = a[k+1]; a[k+1] = tmp; cands.push(a.join("→")); }
      cands = cands.filter(function(c, j){ return c!==right && cands.indexOf(c)===j; });
      var wrong = [cands[0]].concat(shuffle(cands.slice(1))).slice(0,3);
      if(wrong.length<3) return;
      kb.push({ id:"jhkt:kanbun:" + i, cat:"中" + x.g + " 古典（漢文の返り点）", q:"返り点にしたがって読む順番として正しいものは？<br><span class=\"jh-kj\">" + shown + "</span>", choices:[right].concat(wrong), answer:0,
        explain:"読む順番：" + right + "（書き下し文：" + x.yomi + "）。" + x.why + "<br>まちがえやすい点：レ点は一字だけ上にかえる。一二点は、二字以上はなれた字にかえるときに使う。" + (r.toks.some(function(t){ return t.skip; }) ? "「" + r.toks.filter(function(t){ return t.skip; }).map(function(t){ return t.c; }).join("・") + "」は置き字で読まない。" : "") });
    });
    lv.push({ id:"kt_kanbun", name:"漢文の返り点", questions:kb });
    kunits.push({ id:"jhkt", name:"古典（古文・漢文を読むための基礎）", levelNote:"歴史的仮名遣い・重要古語・係り結び・返り点", levels:lv.filter(function(l){ return l.questions.length>=8; }) });
  })();

  // 類義語・対義語（8択）
  (function(){
    var words = []; RUI.forEach(function(r){ words = words.concat(r.ws); }); TAI.forEach(function(t){ words.push(t.a, t.b); });
    words = words.filter(function(w, i){ return words.indexOf(w)===i; });
    function related(a, b){ return RUI.some(function(r){ return r.ws.indexOf(a)>=0 && r.ws.indexOf(b)>=0; }) || TAI.some(function(t){ return (t.a===a&&t.b===b)||(t.a===b&&t.b===a); }); }
    function shareK(a, b){ for(var i=0;i<a.length;i++) if(b.indexOf(a.charAt(i))>=0) return true; return false; }
    function dist(target, ans){ return shuffle(words.filter(function(w){ return w!==target && w!==ans && !related(w, target) && !related(w, ans); })).slice(0,7); }
    var rq = [], tq = [];
    RUI.forEach(function(r){ r.ws.forEach(function(a){ r.ws.forEach(function(b){ if(a===b) return;
      var d = dist(a, b); rq.push({ grp:"rui:" + r.ws.join(","), id:"jhgk:rui:" + a + ":" + b, cat:"中" + r.g + " 類義語", q:"「" + a + "」の類義語（にた意味の言葉）は？", choices:[b].concat(d), answer:0,
        explain:"「" + a + "」と「" + b + "」は、にた意味の言葉（類義語）。まちがえやすい点：反対の意味の言葉（対義語）と取りちがえないようにしよう。" }); }); }); });
    TAI.forEach(function(t){ [[t.a,t.b],[t.b,t.a]].forEach(function(p){
      var d = dist(p[0], p[1]); tq.push({ grp:"tai:" + [t.a, t.b].sort().join(","), id:"jhgk:tai:" + p[0], cat:"中" + t.g + " 対義語", q:"「" + p[0] + "」の対義語（反対の意味の言葉）は？", choices:[p[1]].concat(d), answer:0,
        explain:"「" + p[0] + "」と「" + p[1] + "」は、反対の意味の言葉（対義語）。" + (shareK(p[0], p[1]) ? "同じ漢字をふくむ組み合わせ（" + p[0] + "・" + p[1] + "）。" : "") + "まちがえやすい点：一字ずつ反対の意味の漢字になっていることが多い。にた意味の言葉（類義語）と取りちがえないようにしよう。" }); }); });
    kunits.push({ id:"jhgk_ruitai", name:"類義語・対義語", levelNote:"にた意味の言葉と、反対の意味の言葉", levels:[ { id:"gk_rui", name:"類義語", questions:rq }, { id:"gk_tai", name:"対義語", questions:tq } ] });
  })();

  /* 2026-12-27 単語・熟語は eitango/（中学英語（単語・熟語））に一本化。中学ゾーンの英語は構文・並べかえだけ出す */
  units = units.filter(function(u){ return /^jh_kobun/.test(u.id); });
  mcZoneData("jh", {
    jh_eigo:   { units: units },
    jh_kokugo: { units: kunits },
    jh_sugaku: { units: munits },
    jh_rika:   { units: runits },
    jh_shakai: { units: sunits }
  });
})();
