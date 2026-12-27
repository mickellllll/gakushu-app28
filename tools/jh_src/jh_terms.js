  // ======== 中学理科・社会（用語）========
  // 「説明→用語を選ぶ（8択）」と「用語→説明を選ぶ（4択）」の2方向。同じ用語の2方向は grp で1回のテストに1つだけ。
  function termUnits(text, subjName, idp){
    var secs = [], cur = null;
    text.split("\n").forEach(function(l){
      if(!l || l.charAt(0)==="#") return;
      if(l.indexOf("@ ")===0){ var p = l.slice(2).split("|"); cur = { g:Number(p[0]), name:p[1], items:[] }; secs.push(cur); return; }
      var f = l.split("|"); cur.items.push({ w:f[0], d:f[1], trap:f[2]||"", ng:(f[3]||"").split(",").filter(Boolean), sec:cur });
    });
    var all = []; secs.forEach(function(s){ all = all.concat(s.items); });
    function ngPair(a, b){ return a.ng.indexOf(b.w)>=0 || b.ng.indexOf(a.w)>=0; }
    function pick(it, n, key){
      var same = shuffle(it.sec.items.filter(function(o){ return o!==it && !ngPair(o, it); }));
      var other = shuffle(all.filter(function(o){ return o.sec!==it.sec && o.sec.g===it.sec.g && !ngPair(o, it); }));
      var out = [];
      same.concat(other).forEach(function(o){
        if(out.length>=n) return;
        if(o[key]===it[key] || out.some(function(x){ return x[key]===o[key] || ngPair(x, o); })) return;
        out.push(o);
      });
      return out;
    }
    var units = [];
    [1,2,3].forEach(function(g){
      var levels = secs.filter(function(s){ return s.g===g; }).map(function(s, si){
        var qs = [];
        s.items.forEach(function(it, k){
          var mate = it.sec.items.filter(function(o){ return ngPair(o, it); })[0];
          var trap = it.trap || (mate ? "「" + mate.w + "」（" + mate.d + "）と区別しよう。" : "説明の中の大事な言葉（どこで・何が・どうなる）に注目して覚えよう。");
          var d1 = pick(it, 7, "w"), d2 = pick(it, 3, "d");
          var base = idp + ":" + g + ":" + s.name + ":" + it.w;
          if(d1.length===7) qs.push({ grp:base, id:base + ":w", cat:"中" + g + " " + subjName + "（" + s.name + "）", q:"次の説明にあてはまる用語は？<br>" + it.d, choices:[it.w].concat(d1.map(function(o){ return o.w; })), answer:0,
            explain:"「" + it.w + "」は、" + it.d + "。<br>まちがえやすい点：" + trap });
          if(d2.length===3) qs.push({ grp:base, id:base + ":d", cat:"中" + g + " " + subjName + "（" + s.name + "）", q:"「" + it.w + "」の説明として正しいものは？", choices:[it.d].concat(d2.map(function(o){ return o.d; })), answer:0,
            explain:"「" + it.w + "」は、" + it.d + "。<br>まちがえやすい点：" + trap });
        });
        return { id:idp + g + "_" + (si+1), name:s.name, questions:qs };
      }).filter(function(l){ return l.questions.length>=8; });
      if(levels.length) units.push({ id:idp + "_" + g, name:subjName + "（中" + g + "の目安）", levelNote:levels.map(function(l){ return l.name; }).join("・"), levels:levels });
    });
    return units;
  }
  var runits = termUnits(RIKA, "理科", "jhr"), sunits = termUnits(SHAKAI, "社会", "jhs");
