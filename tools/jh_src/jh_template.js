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
      qs.push({ id: idp + ":ej", cat: gradeLabel + " " + catLabel, q: "<b class=\"jh-en\">" + it.w + "</b>（" + posName(it) + "）の意味は？",
        choices: [it.m].concat(d1.map(function(d){ return d.m; })), answer: 0,
        explain: why + confuse(it, all, d1),
        mh: [null].concat(d1.map(function(d){ return "「" + d.m + "」は「" + d.w + "」の意味です。"; })) });
    }
    // 日本語 → 英語
    var d2 = pickDist(it, pools, 7);
    if(d2.length === 7){
      qs.push({ id: idp + ":je", cat: gradeLabel + " " + catLabel, q: "「" + it.m + "」（" + posName(it) + "）を英語で言うと？",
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
  [1,2,3].forEach(function(g){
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

  mcZoneData("jh", {
    jh_eigo:   { units: units },
    jh_kokugo: { units: [] },
    jh_sugaku: { units: [] },
    jh_rika:   { units: [] },
    jh_shakai: { units: [] }
  });
})();
