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
  /* 意味が重なる語（どちらを選んでも正解になりうる）は、たがいに誤答にしない */
  var SYN = [["big","large"],["glad","happy"],["begin","start"],["hear","listen"],["see","look","watch"],["say","tell","speak","talk"],["trip","travel"],["shop","store"],["road","street","way"],["fast","quick"],["end","finish"],["close","shut"],["sick","ill"],["gift","present"],["mistake","error"],["like","prefer","love"],["have","hold","keep"],["get","arrive","reach"],["learn","remember"],["high","expensive"],["old","ancient"],["strong","powerful"],["special","unique"],["equal","fair"],["true","real"],["purpose","goal"],["ability","skill"],["climate","weather"],["price","value"],["sky","space"],["help 人 with 〜","help 人 〜"],["be full of 〜","be filled with 〜"],["come back","come home"],["reach","arrive"],["realize","notice"],["discover","find"],["create","make"],["maybe","perhaps","probably"],["though","although"],
    ["get to 〜","arrive at 〜"],["each other","one another"],["at last","finally"],["some day","someday"],["a lot of 〜","a number of 〜"],["such as 〜","for example"]];
  function synOf(a, b){ for(var i=0;i<SYN.length;i++){ if(SYN[i].indexOf(a)>=0 && SYN[i].indexOf(b)>=0) return true; } return false; }
  function parseW(t, g){ return t.split("\n").map(function(l){ var p = l.split("|"); return { w:p[0], p:p[1], m:p[2], f:p[3]||"", g:g }; }); }
  function parseI(t){ return t.split("\n").filter(function(l){ return l && l.charAt(0)!=="#"; }).map(function(l){ var p = l.split("|"); return { g:Number(p[0]), w:p[1], p:"熟", m:p[2], f:"", g2:Number(p[0]) }; }); }
  /* 意味を、くらべるための小さなまとまりに分ける（かっこの中は補足なので除く） */
  function toks(m){ return String(m).replace(/（[^）]*）/g, "").split(/[・、]/).map(function(s){ return s.replace(/^〜/, "").trim(); }).filter(Boolean); }
  function overlap(a, b){
    var A = toks(a), B = toks(b);
    for(var i=0;i<A.length;i++) for(var j=0;j<B.length;j++){
      var x = A[i], y = B[j];
      if(x===y) return true;
      if(x.length>=2 && y.length>=2 && (x.indexOf(y)>=0 || y.indexOf(x)>=0)) return true;
    }
    return false;
  }
  function lev(a, b){ a = a.toLowerCase(); b = b.toLowerCase(); var d = []; for(var i=0;i<=a.length;i++){ d[i] = [i]; } for(var j=1;j<=b.length;j++) d[0][j] = j;
    for(i=1;i<=a.length;i++) for(j=1;j<=b.length;j++) d[i][j] = Math.min(d[i-1][j]+1, d[i][j-1]+1, d[i-1][j-1]+(a[i-1]===b[j-1]?0:1)); return d[a.length][b.length]; }
  function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j = Math.floor(Math.random()*(i+1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* 誤答を n こ選ぶ：同じ品詞・同じ学年から先に。意味が重なるもの・同じつづり・同じ意味の文字は使わない */
  function pickDist(it, pools, n){
    var out = [], usedW = {}, usedM = {};
    usedW[it.w.toLowerCase()] = 1; usedM[it.m] = 1;
    for(var k=0;k<pools.length && out.length<n;k++){
      var c = shuffle(pools[k].slice());
      for(var i=0;i<c.length && out.length<n;i++){
        var d = c[i];
        if(usedW[d.w.toLowerCase()] || usedM[d.m]) continue;
        if(overlap(d.m, it.m) || synOf(d.w, it.w)) continue;
        if(out.some(function(o){ return overlap(o.m, d.m) || synOf(o.w, d.w); })) continue;
        out.push(d); usedW[d.w.toLowerCase()] = 1; usedM[d.m] = 1;
      }
    }
    return out;
  }
  function posName(it){ return it.p==="熟" ? "熟語" : (POS[it.p] || ""); }
  function confuse(it, all, dist){
    if(it.p !== "熟"){
      var sims = all.filter(function(o){ return o.w.toLowerCase()!==it.w.toLowerCase() && o.w.length>=3 && Math.abs(o.w.length-it.w.length)<=2 && lev(o.w, it.w)<=(it.w.length>=6?2:1); });
      if(sims.length) return "「" + sims[0].w + "」（" + sims[0].m + "）とつづりがにているので注意しよう。";
    }
    var d = dist[0];
    return d ? "選択肢の「" + d.w + "」は「" + d.m + "」という意味。区別して覚えよう。" : "";
  }
  function mkQs(it, all, pools, gradeLabel, catLabel){
    var qs = [];
    var why = "「" + it.w + "」は" + posName(it) + "で、「" + it.m + "」という意味。" + (it.f ? "（" + it.f + "）" : "");
    // 英語 → 日本語
    var d1 = pickDist(it, pools, 7);
    if(d1.length === 7){
      qs.push({ cat: gradeLabel + " " + catLabel, q: "<b class=\"jh-en\">" + it.w + "</b>（" + posName(it) + "）の意味は？",
        choices: [it.m].concat(d1.map(function(d){ return d.m; })), answer: 0,
        explain: why + confuse(it, all, d1),
        mh: [null].concat(d1.map(function(d){ return "「" + d.m + "」は「" + d.w + "」の意味です。"; })) });
    }
    // 日本語 → 英語
    var d2 = pickDist(it, pools, 7);
    if(d2.length === 7){
      qs.push({ cat: gradeLabel + " " + catLabel, q: "「" + it.m + "」（" + posName(it) + "）を英語で言うと？",
        choices: [it.w].concat(d2.map(function(d){ return d.w; })), answer: 0,
        explain: why + confuse(it, all, d2),
        mh: [null].concat(d2.map(function(d){ return "「" + d.w + "」は「" + d.m + "」という意味です。"; })) });
    }
    return qs;
  }
  var CIRC = "①②③④⑤⑥⑦⑧⑨⑩⑪⑫";
  function chunks(arr, size){ var out = []; for(var i=0;i<arr.length;i+=size) out.push(arr.slice(i, i+size)); return out; }

  // ---- 英単語 ----
  var WALL = [].concat(parseW(W[1],1), parseW(W[2],2), parseW(W[3],3));
  var units = [];
  [1,2,3].forEach(function(g){
    var list = WALL.filter(function(x){ return x.g===g; });
    var levels = chunks(list, 50).map(function(ch, ci){
      var qs = [];
      ch.forEach(function(it){
        var same = WALL.filter(function(o){ return o.p===it.p && o.g===g; });
        var other = WALL.filter(function(o){ return o.p===it.p && o.g!==g; });
        var FN = "前接疑副代助";
        var fn = FN.indexOf(it.p)>=0 ? WALL.filter(function(o){ return FN.indexOf(o.p)>=0 && o.p!==it.p; }) : [];
        qs = qs.concat(mkQs(it, WALL, [same, other, fn], "中" + g, "英単語（" + POS[it.p] + "）"));
      });
      var from = ci*50 + 1, to = ci*50 + ch.length;
      var pc = {}; ch.forEach(function(it){ pc[POS[it.p]] = (pc[POS[it.p]]||0) + 1; });
      return { id: "w" + g + "_" + (ci+1), name: CIRC.charAt(ci) + " No." + from + "〜" + to,
        note: Object.keys(pc).map(function(k){ return k + pc[k]; }).join("・"), questions: qs };
    });
    units.push({ id: "jh_tango" + g, name: "英単語（中" + g + "）", levelNote: list.length + "語・50語ずつの区切り（英語→日本語／日本語→英語）", levels: levels });
  });

  // ---- 英熟語 ----
  var IALL = parseI(IDIOMS);
  [1,2,3].forEach(function(g){
    var list = IALL.filter(function(x){ return x.g===g; });
    var levels = chunks(list, 35).map(function(ch, ci){
      var qs = [];
      ch.forEach(function(it){
        var same = IALL.filter(function(o){ return o.g===g; });
        var other = IALL.filter(function(o){ return o.g!==g; });
        qs = qs.concat(mkQs(it, IALL, [same, other], "中" + g, "英熟語"));
      });
      var from = ci*35 + 1, to = ci*35 + ch.length;
      return { id: "i" + g + "_" + (ci+1), name: CIRC.charAt(ci) + " No." + from + "〜" + to, questions: qs };
    });
    units.push({ id: "jh_jukugo" + g, name: "英熟語（中" + g + "）", levelNote: list.length + "こ（熟語→意味／意味→熟語）", levels: levels });
  });

  mcZoneData("jh", {
    jh_eigo:   { units: units },
    jh_kokugo: { units: [] },
    jh_sugaku: { units: [] },
    jh_rika:   { units: [] },
    jh_shakai: { units: [] }
  });
})();
