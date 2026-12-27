  // ======== 中学数学（入試） ========
  // 数値は決まった種（シード）から作るので、毎回同じ問題になる（問題ごとの記録・正答率がばらばらにならない）。
  var munits = [];
  (function(){
    function rng(seed){ var a = seed >>> 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    var R;
    function ri(a, b){ return a + Math.floor(R() * (b - a + 1)); }
    function nz(a, b){ var v; do { v = ri(a, b); } while(v === 0); return v; }
    function pk(arr){ return arr[Math.floor(R() * arr.length)]; }
    function sh(a){ a = a.slice(); for(var i=a.length-1;i>0;i--){ var j = Math.floor(R()*(i+1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    var M = "−";
    function n(v){ return v < 0 ? M + (-v) : String(v); }          // −3
    function p(v){ return v < 0 ? "（" + M + (-v) + "）" : String(v); } // （−3）
    function gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while(b){ var t = a % b; a = b; b = t; } return a || 1; }
    function fr(nu, de){ if(de < 0){ nu = -nu; de = -de; } var g = gcd(nu, de); nu /= g; de /= g; return de === 1 ? n(nu) : (nu < 0 ? M : "") + Math.abs(nu) + "/" + de; }
    function lin(a, b, x){ // a x + b
      x = x || "x"; var s = "";
      if(a === 1) s = x; else if(a === -1) s = M + x; else if(a !== 0) s = n(a) + x;
      if(b !== 0){ if(s) s += (b > 0 ? "＋" + b : M + (-b)); else s = n(b); }
      return s || "0";
    }
    function term(c, v){ if(c === 0) return ""; if(c === 1) return v; if(c === -1) return M + v; return n(c) + v; }
    function poly(cs){ // [[c,"x²"],[c,"x"],[c,""]]
      var s = "";
      cs.forEach(function(t){ var c = t[0], v = t[1]; if(!c) return; var body = v ? (Math.abs(c) === 1 ? v : Math.abs(c) + v) : String(Math.abs(c)); if(!s) s = (c < 0 ? M : "") + body; else s += (c < 0 ? M : "＋") + body; });
      return s || "0";
    }
    // 正解と、まちがいやすい答え（誤答）から8つの選択肢を作る。足りないときは近い数で補う
    function eight(ans, wrongs, fill){
      var out = [ans];
      wrongs.forEach(function(w){ if(w && !/\d\.\d/.test(w) && out.length < 8 && w !== ans && out.indexOf(w) < 0) out.push(w); });
      var k = 1, guard = 0;
      while(out.length < 8 && guard++ < 200){ var w = fill(k); k++; if(w !== ans && out.indexOf(w) < 0) out.push(w); }
      return out;
    }
    function numFill(v, unit){ unit = unit || ""; return function(k){ var d = (k % 2 ? 1 : -1) * Math.ceil(k / 2); return n(v + d) + unit; }; }
    var LV = [];
    function level(g, id, name, why, trap, make, count){
      R = rng(id.split("").reduce(function(a, c){ return a * 31 + c.charCodeAt(0) >>> 0; }, 7));
      var qs = [], seen = {};
      for(var i=0, tries=0; qs.length < (count||16) && tries < 400; tries++){
        var q = make(); if(!q || seen[q.q]) continue; seen[q.q] = 1;
        // 式は半角のかっこ・＋で書く（全角だと幅が広く、選択肢が2行に折り返しやすいため）
        var hw = function(t){ return String(t).replace(/（/g, "(").replace(/）/g, ")").replace(/＋/g, "+").replace(/，/g, ", "); };
        q.q = hw(q.q); q.ch = q.ch.map(hw); q.ex = hw(q.ex);
        qs.push({ id:"jhm:" + id + ":" + qs.length, cat:"中" + g + " " + name, q:q.q, choices:q.ch, answer:0,
          explain:q.ex + "<br>きまり：" + why + "<br>まちがえやすい点：" + trap });
      }
      LV.push({ g:g, lv:{ id:id, name:name, questions:qs } });
    }

    /* ---- 中1 ---- */
    level(1, "m1_seifu1", "正負の数（たし算・ひき算）",
      "ひく数の符号を変えてたし算にする（a−（−b）＝a＋b）。正の項・負の項をそれぞれまとめてから計算すると速い。",
      "「−（−3）」を「−3」のままにしてしまうまちがいが多い。",
      function(){ var a = nz(-9, 9), b = nz(-9, 9), c = nz(-9, 9); var ans = a - b + c;
        return { q:"計算しよう。<br>" + n(a) + " − " + p(b) + " ＋ " + p(c), ch:eight(n(ans), [n(a + b + c), n(a - b - c), n(-ans), n(a + b - c)], numFill(ans)),
          ex:n(a) + " − " + p(b) + " ＋ " + p(c) + " ＝ " + n(a) + (b < 0 ? " ＋ " + (-b) : " − " + b) + (c < 0 ? " − " + (-c) : " ＋ " + c) + " ＝ " + n(ans) }; });
    level(1, "m1_seifu2", "正負の数（かけ算・わり算・累乗）",
      "負の数が奇数個なら答えは負、偶数個なら正。（−a）² は正、−a² は負。",
      "−3² は −（3×3）＝−9、（−3）² ＝9 のちがいに注意。",
      function(){ var t = ri(0, 2);
        if(t === 0){ var a = ri(2, 5), b = nz(-6, 6); var ans = -a * a * b; return { q:"計算しよう。<br>" + M + a + "² × " + p(b), ch:eight(n(ans), [n(a * a * b), n(-2 * a * b), n(2 * a * b)], numFill(ans)), ex:M + a + "² ＝ " + M + (a * a) + "　だから　" + M + (a * a) + " × " + p(b) + " ＝ " + n(ans) }; }
        if(t === 1){ var a1 = ri(2, 5), b1 = nz(-6, 6); var ans1 = a1 * a1 * b1; return { q:"計算しよう。<br>（" + M + a1 + "）² × " + p(b1), ch:eight(n(ans1), [n(-a1 * a1 * b1), n(-2 * a1 * b1), n(2 * a1 * b1)], numFill(ans1)), ex:"（" + M + a1 + "）² ＝ " + (a1 * a1) + "　だから　" + (a1 * a1) + " × " + p(b1) + " ＝ " + n(ans1) }; }
        var x = nz(-6, 6), y = nz(-4, 4), z = nz(-5, 5); var top = x * y * z; var dv = pk([y, z].filter(function(v){ return Math.abs(v) > 1; }).concat([x]));
        if(!dv || top % dv) return null; var ans2 = top / dv;
        return { q:"計算しよう。<br>" + p(x) + " × " + p(y) + " × " + p(z) + " ÷ " + p(dv), ch:eight(n(ans2), [n(-ans2), n(top), n(top * dv)], numFill(ans2)), ex:"負の数が " + [x, y, z, dv].filter(function(v){ return v < 0; }).length + " 個なので、答えの符号は" + (ans2 < 0 ? "−" : "＋") + "。" + Math.abs(x) + "×" + Math.abs(y) + "×" + Math.abs(z) + "÷" + Math.abs(dv) + "＝" + Math.abs(ans2) + "　答えは " + n(ans2) }; });
    level(1, "m1_moji", "文字式の計算",
      "かっこの前の数をかっこの中のすべての項にかける（分配法則）。そのあと、x の項どうし、数の項どうしをまとめる。",
      "かっこの前が負のとき、かっこの中の2つ目の項の符号を変え忘れやすい。",
      function(){ var a = ri(2, 5), b = nz(-6, 6), c = nz(-4, 4), d = nz(-6, 6), e = ri(1, 4);
        var X = a * e + c * 1, C = a * b + c * d; // a(ex+b)+c(x+d)
        var ans = lin(X, C), wrong1 = lin(X, a * b + c * d * -1 * -1 + 0 + (c < 0 ? -2 * c * d : 0)), wrong2 = lin(a * e + c, a * b + d), wrong3 = lin(a * e - c, a * b - c * d);
        return { q:"計算しよう。<br>" + a + "（" + lin(e, b) + "）" + (c < 0 ? " − " + (-c) : " ＋ " + c) + "（" + lin(1, d) + "）", ch:eight(ans, [wrong1, wrong2, wrong3, lin(X, -C), lin(-X, C)], function(k){ return lin(X, C + (k % 2 ? k : -k)); }),
          ex:a + "×" + lin(e, b).replace(/^/, "（") + "）＝ " + lin(a * e, a * b) + "、" + n(c) + "×（" + lin(1, d) + "）＝ " + lin(c, c * d) + "　まとめて " + ans }; });
    level(1, "m1_hoteishiki", "一次方程式",
      "x をふくむ項を左辺に、数の項を右辺に移項する（移項すると符号が変わる）。最後に x の係数でわる。",
      "移項したときに符号を変え忘れる。両辺を x の係数でわるときの符号にも注意。",
      function(){ var x = nz(-8, 8), a = nz(-6, 7), c = nz(-6, 7); if(a === c) return null; var b = nz(-12, 12); var d = a * x + b - c * x;
        return { q:"方程式を解こう。<br>" + lin(a, b) + " ＝ " + lin(c, d), ch:eight("x＝" + n(x), ["x＝" + n(-x), (d - b) % (a + c) === 0 && a + c ? "x＝" + n((d - b) / (a + c)) : "", (d + b) % (a - c) === 0 ? "x＝" + n((d + b) / (a - c)) : ""], function(k){ return "x＝" + n(x + (k % 2 ? 1 : -1) * Math.ceil(k / 2)); }),
          ex:lin(a, b) + " ＝ " + lin(c, d) + "　→　" + lin(a - c, 0) + " ＝ " + n(d - b) + "　→　x ＝ " + n(x) }; });
    level(1, "m1_hirei", "比例と反比例",
      "比例は y＝ax（x が2倍になると y も2倍）、反比例は y＝a/x（x と y の積がいつも a）。まず a を求める。",
      "反比例なのに比例として計算してしまうまちがいに注意。",
      function(){ var t = ri(0, 1), x1 = nz(-6, 6), a = nz(-6, 6), x2 = nz(-6, 6); if(x1 === x2) return null;
        if(t === 0){ var y1 = a * x1, ans = a * x2; return { q:"y は x に比例し、x＝" + n(x1) + " のとき y＝" + n(y1) + " です。x＝" + n(x2) + " のときの y の値は？", ch:eight("y＝" + n(ans), ["y＝" + n(-ans), (y1 * x1) % x2 === 0 ? "y＝" + n(y1 * x1 / x2) : "", "y＝" + n(y1 + x2 - x1)], function(k){ return "y＝" + n(ans + (k % 2 ? 1 : -1) * Math.ceil(k / 2)); }), ex:"y＝ax に x＝" + n(x1) + "、y＝" + n(y1) + " を入れて a＝" + n(a) + "。y＝" + n(a) + "x に x＝" + n(x2) + " を入れて y＝" + n(ans) }; }
        var A = x1 * pk([2, 3, 4, 6, 12]) ; var B = A; if(A % x1 || A % x2) return null; var y1b = A / x1, ansb = A / x2;
        return { q:"y は x に反比例し、x＝" + n(x1) + " のとき y＝" + n(y1b) + " です。x＝" + n(x2) + " のときの y の値は？", ch:eight("y＝" + n(ansb), ["y＝" + n(-ansb), "y＝" + n(y1b * x2 / x1 === Math.round(y1b * x2 / x1) ? y1b * x2 / x1 : ansb + 7), "y＝" + n(A)], function(k){ return "y＝" + n(ansb + (k % 2 ? 1 : -1) * Math.ceil(k / 2)); }), ex:"反比例は xy＝a。a＝" + n(x1) + "×" + p(y1b) + "＝" + n(A) + "。y＝" + n(A) + "÷" + p(x2) + "＝" + n(ansb) }; });
    level(1, "m1_ougi", "おうぎ形の弧の長さと面積",
      "半径 r、中心角 a° のおうぎ形で、弧の長さ＝2πr×a/360、面積＝πr²×a/360。",
      "弧の長さで「2」をかけ忘れる、面積で r² にし忘れるまちがいが多い。",
      function(){ var r = pk([3, 4, 6, 8, 9, 10, 12]), a = pk([30, 45, 60, 90, 120, 135, 150, 240, 270]); var t = ri(0, 1);
        var area = r * r * a / 360, arc = 2 * r * a / 360; if(t === 0 && area !== Math.round(area)) return null; if(t === 1 && arc !== Math.round(arc)) return null;
        var pi = function(v){ return (v === 1 ? "" : v) + "π"; };
        if(t === 0) return { q:"半径 " + r + "cm、中心角 " + a + "° のおうぎ形の面積は？", ch:eight(pi(area) + "cm²", [pi(arc) + "cm²", pi(r * a / 360 === Math.round(r * a / 360) ? r * a / 360 : area * 2) + "cm²", pi(r * r) + "cm²", pi(area * 2) + "cm²"], function(k){ return pi(area + k) + "cm²"; }), ex:"π×" + r + "²×" + a + "/360 ＝ " + pi(area) + "cm²" };
        return { q:"半径 " + r + "cm、中心角 " + a + "° のおうぎ形の弧の長さは？", ch:eight(pi(arc) + "cm", [pi(area) + "cm", pi(arc / 2 === Math.round(arc / 2) ? arc / 2 : arc * 3) + "cm", pi(2 * r) + "cm", pi(arc * 2) + "cm"], function(k){ return pi(arc + k) + "cm"; }), ex:"2π×" + r + "×" + a + "/360 ＝ " + pi(arc) + "cm" }; });
    level(1, "m1_kukan", "立体の体積",
      "柱体の体積＝底面積×高さ。錐体（角錐・円錐）の体積＝1/3×底面積×高さ。",
      "錐体で 1/3 をかけ忘れるまちがいが多い。円の面積は πr²（2πr ではない）。",
      function(){ var t = ri(0, 2), r = ri(2, 6), h = pk([3, 6, 9, 12]);
        var pi = function(v){ return (v === 1 ? "" : v) + "π"; };
        if(t === 0){ var v = r * r * h; return { q:"底面の半径 " + r + "cm、高さ " + h + "cm の円柱の体積は？", ch:eight(pi(v) + "cm³", [pi(v / 3) + "cm³", pi(2 * r * h) + "cm³", pi(r * h) + "cm³", pi(v * 2) + "cm³"], function(k){ return pi(v + k * r) + "cm³"; }), ex:"π×" + r + "²×" + h + " ＝ " + pi(v) + "cm³" }; }
        if(t === 1){ var v2 = r * r * h / 3; return { q:"底面の半径 " + r + "cm、高さ " + h + "cm の円錐の体積は？", ch:eight(pi(v2) + "cm³", [pi(r * r * h) + "cm³", pi(2 * r * h / 3) + "cm³", pi(r * h) + "cm³", pi(v2 * 2) + "cm³"], function(k){ return pi(v2 + k) + "cm³"; }), ex:"1/3×π×" + r + "²×" + h + " ＝ " + pi(v2) + "cm³" }; }
        var s = ri(2, 8), v3 = s * s * h / 3; return { q:"底面が1辺 " + s + "cm の正方形で、高さ " + h + "cm の正四角錐の体積は？", ch:eight(v3 + "cm³", [s * s * h + "cm³", s * h + "cm³", 4 * s * h / 3 + "cm³", v3 * 2 + "cm³"], function(k){ return (v3 + k) + "cm³"; }), ex:"1/3×" + s + "×" + s + "×" + h + " ＝ " + v3 + "cm³" }; });
    level(1, "m1_data", "データの活用（平均値・中央値・範囲）",
      "平均値＝合計÷個数。中央値は小さい順に並べたまん中の値（個数が偶数なら、まん中の2つの平均）。範囲＝最大値−最小値。",
      "中央値は、並べかえる前のまん中の値ではない。必ず小さい順に並べてから考える。",
      function(){ var cnt = pk([5, 7, 9]), arr = []; for(var i=0;i<cnt;i++) arr.push(ri(1, 20)); var t = ri(0, 2), sorted = arr.slice().sort(function(a, b){ return a - b; });
        var sum = arr.reduce(function(a, b){ return a + b; }, 0), med = sorted[(cnt - 1) / 2], rng2 = sorted[cnt - 1] - sorted[0];
        var list = arr.join("、");
        if(t === 0){ if(sum % cnt) return null; var av = sum / cnt; return { q:"次のデータの平均値は？<br>" + list, ch:eight(String(av), [String(med), String(rng2), String(arr[(cnt - 1) / 2])], numFill(av)), ex:"合計 " + sum + " ÷ " + cnt + " ＝ " + av }; }
        if(t === 1){ if(med === arr[(cnt - 1) / 2]) return null; return { q:"次のデータの中央値は？<br>" + list, ch:eight(String(med), [String(arr[(cnt - 1) / 2]), String(rng2), String(Math.round(sum / cnt))], numFill(med)), ex:"小さい順に並べると " + sorted.join("、") + "。まん中は " + med }; }
        return { q:"次のデータの範囲は？<br>" + list, ch:eight(String(rng2), [String(sorted[cnt - 1]), String(med), String(sorted[cnt - 1] + sorted[0])], numFill(rng2)), ex:"最大値 " + sorted[cnt - 1] + " − 最小値 " + sorted[0] + " ＝ " + rng2 }; });

    /* ---- 中2 ---- */
    level(2, "m2_shiki", "式の計算（多項式）",
      "かっこをはずしてから、同じ文字の項（同類項）どうしをまとめる。",
      "かっこの前の負の数を、2つ目の項にもかけ忘れやすい。",
      function(){ var a = nz(-4, 5), b = nz(-6, 6), c = nz(-4, 4), d = nz(-6, 6), e = nz(-5, 5), f = nz(-5, 5);
        var X = a * c + e * 1, Y = b * c + f * e; // c(a x + b y) + e(x + f y)
        if(!X && !Y) return null;
        var show = function(A, B){ return poly([[A, "x"], [B, "y"]]); };
        return { q:"計算しよう。<br>" + n(c) + "（" + show(a, b) + "）" + (e < 0 ? " − " + (-e) : " ＋ " + e) + "（" + show(1, f) + "）", ch:eight(show(X, Y), [show(a * c + e, b * c + f), show(a * c - e, b * c - f * e), show(X, -Y), show(-X, Y), show(X, b * c + f)], function(k){ return show(X, Y + (k % 2 ? k : -k)); }),
          ex:"かっこをはずすと " + poly([[a * c, "x"], [b * c, "y"], [e, "x"], [e * f, "y"]]) + "　まとめて " + show(X, Y) }; });
    level(2, "m2_renritsu", "連立方程式",
      "加減法（どちらかの文字の係数をそろえて、たすかひく）か代入法で、1つの文字を消して解く。",
      "求めた x を式に代入して y を求めるとき、代入する式をまちがえないように。答えは x と y の両方を書く。",
      function(){ var x = nz(-6, 6), y = nz(-6, 6), a = nz(-4, 5), b = nz(-4, 5), c = nz(-4, 5), d = nz(-4, 5); if(a * d - b * c === 0) return null;
        var e1 = a * x + b * y, e2 = c * x + d * y;
        var sol = function(X, Y){ return "x＝" + n(X) + "、y＝" + n(Y); };
        return { q:"連立方程式を解こう。<br>" + poly([[a, "x"], [b, "y"]]) + " ＝ " + n(e1) + "<br>" + poly([[c, "x"], [d, "y"]]) + " ＝ " + n(e2), ch:eight(sol(x, y), [sol(y, x), sol(-x, y), sol(x, -y), sol(-x, -y)], function(k){ return sol(x + (k % 2 ? 1 : 0) * Math.ceil(k / 2), y + (k % 2 ? 0 : 1) * Math.ceil(k / 2)); }),
          ex:"答え：" + sol(x, y) + "。確かめ：" + n(a) + "×" + p(x) + "＋" + p(b) + "×" + p(y) + "＝" + n(e1) + "、" + n(c) + "×" + p(x) + "＋" + p(d) + "×" + p(y) + "＝" + n(e2) + " で、2つの式とも成り立つ。" }; });
    level(2, "m2_ichiji", "一次関数",
      "一次関数 y＝ax＋b で、a は変化の割合（傾き）、b は切片。2点を通るときは、傾き＝（y の増加量）÷（x の増加量）で a を求め、1点を代入して b を求める。",
      "傾きを（x の増加量）÷（y の増加量）と逆にしてしまうまちがいに注意。",
      function(){ var a = nz(-4, 4), b = nz(-8, 8), x1 = nz(-4, 4), x2 = nz(-4, 4); if(x1 === x2) return null; var y1 = a * x1 + b, y2 = a * x2 + b;
        var eq = function(A, B){ return "y＝" + lin(A, B); };
        return { q:"2点（" + n(x1) + "，" + n(y1) + "）、（" + n(x2) + "，" + n(y2) + "）を通る直線の式は？", ch:eight(eq(a, b), [eq(-a, b), eq(a, -b), eq(b, a), eq(a, y1), eq(a, b + a)], function(k){ return eq(a, b + (k % 2 ? k : -k)); }),
          ex:"傾き＝（" + n(y2) + "−" + p(y1) + "）÷（" + n(x2) + "−" + p(x1) + "）＝" + n(a) + "。y＝" + n(a) + "x＋b に（" + n(x1) + "，" + n(y1) + "）を代入して b＝" + n(b) }; });
    level(2, "m2_kakudo", "多角形の角",
      "n 角形の内角の和は 180°×（n−2）。多角形の外角の和はいつも 360°。正 n 角形の1つの外角は 360°÷n。",
      "内角の和で（n−2）を n のまま計算してしまう。外角の和は何角形でも 360°。",
      function(){ var t = ri(0, 2), nn = pk([5, 6, 8, 9, 10, 12]);
        if(t === 0){ var s = 180 * (nn - 2); return { q:nn + "角形の内角の和は？", ch:eight(s + "°", [180 * nn + "°", 180 * (nn - 1) + "°", "360°", 180 * (nn - 3) + "°"], function(k){ return (s + 180 * (k + 2)) + "°"; }), ex:"180°×（" + nn + "−2）＝ " + s + "°" }; }
        if(t === 1){ var o = 360 / nn; return { q:"正" + nn + "角形の1つの外角の大きさは？", ch:eight(o + "°", [180 - o + "°", 180 * (nn - 2) / nn + "°", 360 * 2 / nn + "°", "360°"], function(k){ return (o + 5 * k) + "°"; }), ex:"360°÷" + nn + " ＝ " + o + "°" }; }
        var i2 = 180 * (nn - 2) / nn; return { q:"正" + nn + "角形の1つの内角の大きさは？", ch:eight(i2 + "°", [360 / nn + "°", 180 * (nn - 2) + "°", 180 - 360 / nn / 2 + "°", 180 * nn / (nn + 2) === Math.round(180 * nn / (nn + 2)) ? 180 * nn / (nn + 2) + "°" : ""], function(k){ return (i2 + 5 * k) + "°"; }), ex:"内角の和 180°×（" + nn + "−2）＝" + 180 * (nn - 2) + "° を " + nn + " でわって " + i2 + "°" }; }, 12);
    level(2, "m2_kakuritsu", "確率",
      "確率＝（あることがらの起こる場合の数）÷（起こりうるすべての場合の数）。さいころ2つは 6×6＝36 通り。",
      "さいころ2つで（1，2）と（2，1）は別の出方として数える。約分を忘れない。",
      function(){ var t = ri(0, 1);
        if(t === 0){ var s = ri(3, 11), c = 0; for(var i=1;i<=6;i++) for(var j=1;j<=6;j++) if(i + j === s) c++;
          return { q:"大小2つのさいころを同時に投げるとき、出る目の和が " + s + " になる確率は？", ch:eight(fr(c, 36), [fr(c, 6), fr(c, 12), fr(c + 1, 36), fr(Math.max(1, c - 1), 36), fr(1, 6), fr(1, s)], function(k){ return fr(k, 36); }), ex:"和が " + s + " になる出方は " + c + " 通り。" + c + "/36 ＝ " + fr(c, 36) }; }
        var m = ri(3, 4), k2 = ri(1, m - 1), comb = 1; for(var q=0;q<k2;q++) comb = comb * (m - q) / (q + 1); var all = Math.pow(2, m);
        return { q:"1枚の硬貨を " + m + " 回投げるとき、表がちょうど " + k2 + " 回出る確率は？", ch:eight(fr(comb, all), [fr(1, all), fr(k2, m), fr(1, 2), fr(k2, all), fr(comb, 2 * m)], function(k){ return fr(k, all); }), ex:"すべての出方は 2^" + m + "＝" + all + " 通り。表が " + k2 + " 回の出方は " + comb + " 通り。" + comb + "/" + all + " ＝ " + fr(comb, all) }; }, 14);

    /* ---- 中3 ---- */
    level(3, "m3_tenkai", "式の展開",
      "（x＋a）（x＋b）＝x²＋（a＋b）x＋ab。（x＋a）²＝x²＋2ax＋a²。（x＋a）（x−a）＝x²−a²。",
      "（x＋a）² の展開で、まん中の 2ax を忘れて x²＋a² としてしまうまちがいが多い。",
      function(){ var t = ri(0, 2), a = nz(-7, 7), b = nz(-7, 7);
        if(t === 0){ if(a === -b) return null; var ans = poly([[1, "x²"], [a + b, "x"], [a * b, ""]]); return { q:"展開しよう。<br>（" + lin(1, a) + "）（" + lin(1, b) + "）", ch:eight(ans, [poly([[1, "x²"], [a * b, "x"], [a + b, ""]]), poly([[1, "x²"], [a + b, "x"], [-a * b, ""]]), poly([[1, "x²"], [-(a + b), "x"], [a * b, ""]]), poly([[1, "x²"], [a * b, ""]])], function(k){ return poly([[1, "x²"], [a + b + k, "x"], [a * b, ""]]); }), ex:"和 " + n(a + b) + "、積 " + n(a * b) + " なので " + ans }; }
        if(t === 1){ var ans2 = poly([[1, "x²"], [2 * a, "x"], [a * a, ""]]); return { q:"展開しよう。<br>（" + lin(1, a) + "）²", ch:eight(ans2, [poly([[1, "x²"], [a * a, ""]]), poly([[1, "x²"], [a, "x"], [a * a, ""]]), poly([[1, "x²"], [-2 * a, "x"], [a * a, ""]]), poly([[1, "x²"], [2 * a, "x"], [2 * a, ""]])], function(k){ return poly([[1, "x²"], [2 * a + k, "x"], [a * a, ""]]); }), ex:"x² ＋ 2×" + p(a) + "×x ＋ " + p(a) + "² ＝ " + ans2 }; }
        var aa = Math.abs(a), ans3 = poly([[1, "x²"], [-aa * aa, ""]]); return { q:"展開しよう。<br>（x＋" + aa + "）（x" + M + aa + "）", ch:eight(ans3, [poly([[1, "x²"], [aa * aa, ""]]), poly([[1, "x²"], [-2 * aa, "x"], [-aa * aa, ""]]), poly([[1, "x²"], [2 * aa, "x"], [-aa * aa, ""]]), poly([[1, "x²"], [-2 * aa, ""]])], function(k){ return poly([[1, "x²"], [-(aa * aa + k), ""]]); }), ex:"（x＋a）（x−a）＝x²−a² より " + ans3 }; });
    level(3, "m3_inbun", "因数分解",
      "x²＋px＋q は、たして p、かけて q になる2つの数 a、b を見つけて（x＋a）（x＋b）にする。",
      "かけて q になる組み合わせだけでなく、たして p になるかを必ず確かめる。符号に注意。",
      function(){ var a = nz(-8, 8), b = nz(-8, 8); if(a === -b || a > b) return null;
        var f = function(A, B){ return "（" + lin(1, A) + "）（" + lin(1, B) + "）"; };
        var src = poly([[1, "x²"], [a + b, "x"], [a * b, ""]]);
        return { q:"因数分解しよう。<br>" + src, ch:eight(f(a, b), [f(-a, -b), f(-a, b), f(a, -b), a * b > 0 ? f(1, a * b) : f(-1, -a * b)], function(k){ return f(a + k, b); }), ex:"たして " + n(a + b) + "、かけて " + n(a * b) + " になる2つの数は " + n(a) + " と " + n(b) }; });
    level(3, "m3_heihokon", "平方根の計算",
      "√a×√b＝√ab。√（k²×m）＝k√m のように、根号の中を「2乗の数×数」に分けて外に出す。",
      "√a＋√b を √（a＋b）としてはいけない。たし算・ひき算は、根号の中が同じものどうしだけまとめられる。",
      function(){ var t = ri(0, 1), m = pk([2, 3, 5, 6, 7]);
        var sq = function(k){ return (k === 1 ? "" : k) + "√" + m; };
        if(t === 0){ var a = ri(2, 4), b = ri(1, 3); if(a === b) return null; var A = a * a * m, B = b * b * m, ans = a + b; return { q:"計算しよう。<br>√" + A + " ＋ √" + B, ch:eight(sq(ans), ["√" + (A + B), sq(a * b), sq(Math.abs(a - b)), sq(ans * 2), String(ans * m)], function(k){ return sq(ans + k); }), ex:"√" + A + "＝" + sq(a) + "、√" + B + "＝" + sq(b) + "　あわせて " + sq(ans) }; }
        var x = pk([2, 3, 6, 8, 10, 12]), y = pk([2, 3, 6, 8, 18, 15]); var pr = x * y; var k2 = 1, r2 = pr; for(var i=10;i>=2;i--){ if(r2 % (i * i) === 0){ k2 *= i; r2 /= i * i; } } if(r2 === 1 || k2 === 1 || x === y) return null;
        var ans2 = (k2 === 1 ? "" : k2) + "√" + r2;
        return { q:"計算しよう。<br>√" + x + " × √" + y, ch:eight(ans2, ["√" + (x + y), (k2 * 2) + "√" + r2, k2 + "√" + (r2 * 2), String(pr)], function(k){ return (k2 + k) + "√" + r2; }), ex:"√" + x + "×√" + y + "＝√" + pr + "＝" + ans2 }; });
    level(3, "m3_nijihotei", "二次方程式",
      "x²＋px＋q＝0 は、左辺を因数分解して（x−a）（x−b）＝0 とし、x＝a、x＝b を答える。因数分解できないときは解の公式を使う。",
      "（x＋3）（x−5）＝0 の解は x＝−3、5。かっこの中の数の符号を逆にするのを忘れない。",
      function(){ var a = nz(-8, 8), b = nz(-8, 8); if(a >= b) return null;
        var sol = function(A, B){ return A === B ? "x＝" + n(A) : "x＝" + n(A) + "、" + n(B); };
        return { q:"二次方程式を解こう。<br>" + poly([[1, "x²"], [-(a + b), "x"], [a * b, ""]]) + " ＝ 0", ch:eight(sol(a, b), [sol(-b, -a), sol(a, -b), sol(-a, b), sol(a + b, a * b).replace(/^x＝/, "x＝")], function(k){ return sol(a, b + k); }),
          ex:"（" + lin(1, -a) + "）（" + lin(1, -b) + "）＝0 より " + sol(a, b) }; });
    level(3, "m3_nijokansu", "関数 y＝ax²",
      "y＝ax² で、a は1点の座標を代入して求める。変化の割合＝（y の増加量）÷（x の増加量）＝a×（x₁＋x₂）。",
      "y＝ax² の変化の割合は一定ではない（一次関数とちがう）。x の値が負のときの y の符号にも注意。",
      function(){ var t = ri(0, 1), a = nz(-3, 3);
        if(t === 0){ var x = nz(-4, 4), y = a * x * x; return { q:"y は x の2乗に比例し、x＝" + n(x) + " のとき y＝" + n(y) + " です。a の値は？（y＝ax²）", ch:eight("a＝" + n(a), ["a＝" + n(-a), "a＝" + n(y / x === Math.round(y / x) ? y / x : a * 5), "a＝" + n(y), "a＝" + n(a * 2)], function(k){ return "a＝" + n(a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 3); }), ex:"y＝ax² に代入して " + n(y) + "＝a×" + p(x) + "²。a＝" + n(a) }; }
        var x1 = ri(-3, 2), x2 = x1 + ri(1, 4); var ch = a * (x1 + x2);
        return { q:"関数 y＝" + (a === 1 ? "" : a === -1 ? M : n(a)) + "x² で、x の値が " + n(x1) + " から " + n(x2) + " まで増加するときの変化の割合は？", ch:eight(n(ch), [n(-ch), n(a * (x2 - x1)), n(a * (x2 * x2 - x1 * x1)), n(2 * a * x2)], numFill(ch)), ex:"（" + n(a * x2 * x2) + "−" + p(a * x1 * x1) + "）÷（" + n(x2) + "−" + p(x1) + "）＝" + n(ch) + "（a×（x₁＋x₂）でも求められる）" }; });
    level(3, "m3_sanheiho", "三平方の定理",
      "直角三角形の直角をはさむ2辺を a、b、斜辺を c とすると、a²＋b²＝c²。",
      "斜辺（直角の向かいの辺）がどれかを確かめる。斜辺がわかっているときは c²−a² で残りの辺を求める。",
      function(){ var t = ri(0, 1), base = pk([[3, 4, 5], [5, 12, 13], [8, 15, 17], [6, 8, 10]]), k = ri(1, 3); var A = base[0] * k, B = base[1] * k, C = base[2] * k;
        if(t === 0) return { q:"直角をはさむ2辺が " + A + "cm と " + B + "cm の直角三角形の、斜辺の長さは？", ch:eight(C + "cm", [A + B + "cm", "√" + (B * B - A * A) + "cm", (A * B) / 2 + "cm", "√" + (A + B) + "cm"], function(k2){ return (C + k2) + "cm"; }), ex:A + "²＋" + B + "²＝" + (C * C) + "＝" + C + "²　だから " + C + "cm" };
        var a2 = ri(1, 5), b2 = ri(1, 5); if(a2 >= b2) return null; var s = a2 * a2 + b2 * b2; var root = Math.sqrt(s); if(root === Math.round(root)) return null;
        return { q:"斜辺が " + C + "cm、1辺が " + A + "cm の直角三角形の、残りの1辺の長さは？", ch:eight(B + "cm", ["√" + (C * C + A * A) + "cm", C - A + "cm", C + A + "cm", "√" + (C - A) + "cm"], function(k2){ return (B + k2) + "cm"; }), ex:C + "²−" + A + "²＝" + (B * B) + "＝" + B + "²　だから " + B + "cm" }; });
    level(3, "m3_sojihi", "相似な図形の面積比・体積比",
      "相似比が m：n のとき、面積比は m²：n²、体積比は m³：n³。",
      "面積比を相似比のまま m：n としてしまうまちがいが多い。",
      function(){ var m = ri(1, 4), nn = ri(2, 5); if(m >= nn || gcd(m, nn) !== 1) return null; var t = ri(0, 1);
        var r = function(a, b){ return a + "：" + b; };
        if(t === 0) return { q:"相似比が " + r(m, nn) + " の2つの図形の面積比は？", ch:eight(r(m * m, nn * nn), [r(m, nn), r(m * m * m, nn * nn * nn), r(nn * nn, m * m), r(m * m, nn)], function(k){ return r(m * m + k, nn * nn); }), ex:"面積比は相似比の2乗。" + m + "²：" + nn + "² ＝ " + r(m * m, nn * nn) };
        return { q:"相似比が " + r(m, nn) + " の2つの立体の体積比は？", ch:eight(r(m * m * m, nn * nn * nn), [r(m, nn), r(m * m, nn * nn), r(nn * nn * nn, m * m * m), r(m * m * m, nn)], function(k){ return r(m * m * m + k, nn * nn * nn); }), ex:"体積比は相似比の3乗。" + m + "³：" + nn + "³ ＝ " + r(m * m * m, nn * nn * nn) }; }, 10);
    level(3, "m3_enshukaku", "円周角の定理",
      "1つの弧に対する円周角は、その弧に対する中心角の半分。同じ弧に対する円周角はすべて等しい。半円の弧に対する円周角は 90°。",
      "中心角と円周角を取りちがえて、2倍と半分を逆にしてしまう。",
      function(){ var t = ri(0, 1), x = pk([20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80]);
        if(t === 0) return { q:"円 O で、弧 AB に対する中心角∠AOB が " + 2 * x + "° のとき、弧 AB に対する円周角∠APB の大きさは？", ch:eight(x + "°", [2 * x + "°", 4 * x + "°", 180 - 2 * x + "°", 90 - x + "°", 180 - x + "°"], function(k){ return (x + 5 * k) + "°"; }), ex:"円周角は中心角の半分。" + 2 * x + "°÷2 ＝ " + x + "°" };
        return { q:"円 O で、弧 AB に対する円周角∠APB が " + x + "° のとき、中心角∠AOB の大きさは？", ch:eight(2 * x + "°", [x + "°", x / 2 === Math.round(x / 2) ? x / 2 + "°" : 3 * x + "°", 180 - x + "°", 180 - 2 * x + "°", 90 + x + "°"], function(k){ return (2 * x + 5 * k) + "°"; }), ex:"中心角は円周角の2倍。" + x + "°×2 ＝ " + 2 * x + "°" }; }, 12);

    /* ---- 2026-12-28 追加：今までになかった分野 ---- */
    level(1, "m1_hyomenseki", "立体の表面積",
      "表面積＝側面積＋底面積。円柱の側面は、たて＝高さ・横＝底面の円周の長方形。円錐の側面積は π×（底面の半径）×（母線の長さ）。",
      "底面が2つある立体（角柱・円柱）なのに、底面積を1つ分しかたさないまちがいが多い。円錐の底面は1つ。",
      function(){ var t = ri(0, 2), pi = function(v){ return v + "πcm²"; };
        if(t === 0){ var r = ri(1, 6), h = ri(2, 10); var ans = 2 * r * r + 2 * r * h;
          return { q:"底面の半径が " + r + "cm、高さが " + h + "cm の円柱の表面積は？", ch:eight(pi(ans), [pi(r * r + 2 * r * h), pi(2 * r * r + r * h), pi(r * r * h), pi(2 * r * h), pi(r * r + r * h)], function(k){ return pi(ans + 2 * k); }),
            ex:"底面積 π×" + r + "²＝" + r * r + "π が2つで " + 2 * r * r + "π。側面積は 高さ " + h + "×円周 " + 2 * r + "π＝" + 2 * r * h + "π。合わせて " + ans + "πcm²" }; }
        if(t === 1){ var r1 = ri(2, 6), l = r1 + ri(2, 8); var ans1 = r1 * r1 + r1 * l;
          return { q:"底面の半径が " + r1 + "cm、母線の長さが " + l + "cm の円錐の表面積は？", ch:eight(pi(ans1), [pi(r1 * l), pi(2 * r1 * r1 + r1 * l), pi(r1 * r1 + 2 * r1 * l), pi(l * l), pi(r1 * r1 + l * l)], function(k){ return pi(ans1 + k); }),
            ex:"底面積は " + r1 * r1 + "π。側面積は π×" + r1 + "×" + l + "＝" + r1 * l + "π。合わせて " + ans1 + "πcm²" }; }
        var a = ri(2, 8), b = ri(2, 8), c = ri(2, 9); if(a === b && b === c) return null; var ans2 = 2 * (a * b + b * c + c * a);
        return { q:"たて " + a + "cm、横 " + b + "cm、高さ " + c + "cm の直方体の表面積は？", ch:eight(ans2 + "cm²", [(a * b + b * c + c * a) + "cm²", a * b * c + "cm²", 2 * a * b * c + "cm²", (2 * a * b + b * c + c * a) + "cm²"], function(k){ return (ans2 + 2 * k) + "cm²"; }),
          ex:"向かい合う面が2つずつある。2×（" + a + "×" + b + "＋" + b + "×" + c + "＋" + c + "×" + a + "）＝" + ans2 + "cm²" }; }, 14);
    level(2, "m2_hakohige", "四分位数と箱ひげ図",
      "データを小さい順に並べ、真ん中の値が中央値（第2四分位数）。中央値より前の半分の中央値が第1四分位数、後ろの半分の中央値が第3四分位数。四分位範囲＝第3四分位数−第1四分位数。",
      "データの個数が奇数のときは、中央値をのぞいて前半・後半に分ける。並べかえずに計算してしまうまちがいも多い。",
      function(){ var cnt = pk([7, 8, 9, 10, 11]), d = []; for(var i=0;i<cnt;i++) d.push(ri(1, 30)); var srt = d.slice().sort(function(x, y){ return x - y; });
        var med = function(a){ var m = a.length; return m % 2 ? a[(m - 1) / 2] : (a[m / 2 - 1] + a[m / 2]) / 2; };
        var lo = srt.slice(0, Math.floor(cnt / 2)), hi = srt.slice(Math.ceil(cnt / 2));
        var q1 = med(lo), q2 = med(srt), q3 = med(hi), t = ri(0, 3), fm = function(v){ return String(v); };
        var nm = ["第1四分位数", "中央値（第2四分位数）", "第3四分位数", "四分位範囲"][t], ans = [q1, q2, q3, q3 - q1][t];
        var wr = [q1, q2, q3, q3 - q1, srt[cnt - 1] - srt[0], med(d), d[Math.floor(cnt / 2)], (srt[0] + srt[cnt - 1]) / 2].filter(function(v){ return v !== ans; }).map(fm);
        return { q:"次のデータ（" + cnt + "個）の" + nm + "は？<br>" + d.join("、"), ch:eight(fm(ans), wr, function(k){ return fm(ans + k); }),
          ex:"小さい順に並べると " + srt.join("、") + "。中央値 " + q2 + "、第1四分位数 " + q1 + "、第3四分位数 " + q3 + "。" + nm + "は " + ans }; }, 16);
    level(3, "m3_hyohon", "標本調査",
      "標本の割合は、母集団の割合とほぼ等しいと考える。全体の数 ≒ 印をつけた数 × とった数 ÷ その中の印のついた数。",
      "比の式の立て方を逆にしやすい。「全体：印をつけた数 ＝ とった数：その中の印のついた数」で考える。",
      function(){ var t = ri(0, 1);
        if(t === 0){ var a = pk([30, 40, 50, 60, 80, 100, 120]), b = pk([40, 50, 60, 80, 100]), c = ri(2, 20); if((a * b) % c || c >= b) return null; var N = a * b / c;
          return { q:"池の魚 " + a + "匹に印をつけて池にもどした。数日後に " + b + "匹をとると、印のついた魚が " + c + "匹いた。池の魚はおよそ何匹？", ch:eight(N + "匹", [Math.round(a * c / b) + "匹", Math.round(b * c / a) + "匹", a + b + "匹", a * b + "匹", (a + b - c) + "匹"], function(k){ return (N + 10 * k) + "匹"; }),
            ex:"全体：" + a + " ＝ " + b + "：" + c + " より、全体 ＝ " + a + "×" + b + "÷" + c + " ＝ " + N + "匹" }; }
        var n0 = pk([50, 100, 200, 250]), k0 = ri(1, 9), M = pk([1000, 2000, 5000, 10000]); if((M * k0) % n0) return null; var est = M * k0 / n0;
        return { q:"ある工場の製品 " + M + "個から " + n0 + "個を取り出して調べると、" + k0 + "個が不良品だった。全体の不良品はおよそ何個？", ch:eight(est + "個", [k0 * n0 + "個", Math.round(M / k0) + "個", Math.round(M / n0) + "個", M - est + "個", est * 10 + "個"], function(k){ return (est + 5 * k) + "個"; }),
          ex:"不良品の割合は " + k0 + "/" + n0 + "。" + M + "×" + k0 + "÷" + n0 + " ＝ " + est + "個" }; }, 14);
    level(3, "m3_heikosen", "平行線と線分の比",
      "△ABC で、辺 AB 上の点 D、辺 AC 上の点 E について DE∥BC のとき、AD：AB ＝ AE：AC ＝ DE：BC、AD：DB ＝ AE：EC。",
      "DE：BC を AD：DB と同じ比にしてしまうまちがいが多い。DE：BC は AD：AB（全体）と等しい。",
      function(){ var a = ri(1, 6), b = ri(1, 6), t = ri(0, 1);
        if(t === 0){ var c = (a + b) * ri(1, 4); var DE = c * a / (a + b);
          return { q:"△ABC で、辺 AB 上に点 D、辺 AC 上に点 E があり、DE∥BC。AD＝" + a + "cm、DB＝" + b + "cm、BC＝" + c + "cm のとき、DE の長さは？", ch:eight(DE + "cm", [(c * a / b === Math.round(c * a / b) ? c * a / b : c + a) + "cm", c * b / (a + b) + "cm", (c - a) + "cm", (c - b) + "cm", c / 2 + "cm"], function(k){ return (DE + k) + "cm"; }),
            ex:"AD：AB ＝ " + a + "：" + (a + b) + " ＝ DE：" + c + " より、DE ＝ " + c + "×" + a + "÷" + (a + b) + " ＝ " + DE + "cm" }; }
        var AE = a * ri(1, 3); var EC = AE * b / a; if(EC !== Math.round(EC)) return null;
        return { q:"△ABC で、辺 AB 上に点 D、辺 AC 上に点 E があり、DE∥BC。AD＝" + a + "cm、DB＝" + b + "cm、AE＝" + AE + "cm のとき、EC の長さは？", ch:eight(EC + "cm", [AE * a / b === Math.round(AE * a / b) ? AE * a / b + "cm" : (AE + b) + "cm", AE * (a + b) / a + "cm", (AE + b - a) + "cm", AE + "cm"], function(k){ return (EC + k) + "cm"; }),
          ex:"AD：DB ＝ AE：EC より " + a + "：" + b + " ＝ " + AE + "：EC。EC ＝ " + AE + "×" + b + "÷" + a + " ＝ " + EC + "cm" }; }, 14);
    // 文で答える問題（4択）
    function four(ans, wrongs){ return [ans].concat(sh(wrongs).slice(0, 3)); }
    level(2, "m2_godo", "三角形の合同条件",
      "三角形の合同条件は「3組の辺がそれぞれ等しい」「2組の辺とその間の角がそれぞれ等しい」「1組の辺とその両端の角がそれぞれ等しい」の3つ。直角三角形では「斜辺と1つの鋭角」「斜辺と他の1辺」もある。",
      "「2組の辺と1つの角」は、その角が2辺の「間」にないと合同とはいえない。「2組の角がそれぞれ等しい」は相似の条件で、合同の条件ではない。",
      function(){ var L = pk([["A","B","C","D","E","F"],["P","Q","R","X","Y","Z"],["A","B","C","P","Q","R"]]), A = L[0], B = L[1], C = L[2], D = L[3], E = L[4], F = L[5];
        var S3 = "3組の辺がそれぞれ等しい", SAS = "2組の辺とその間の角がそれぞれ等しい", ASA = "1組の辺とその両端の角がそれぞれ等しい", AA = "2組の角がそれぞれ等しい", HA = "直角三角形の斜辺と1つの鋭角がそれぞれ等しい", HS = "直角三角形の斜辺と他の1辺がそれぞれ等しい";
        var t = ri(0, 4), tri = "△" + A + B + C + " と △" + D + E + F + " で、";
        if(t === 0) return { q:tri + A + B + "＝" + D + E + "、" + B + C + "＝" + E + F + "、" + C + A + "＝" + F + D + " のとき、使う合同条件は？", ch:four(S3, [SAS, ASA, AA]), ex:"3組の辺がすべて等しいので「" + S3 + "」。" };
        if(t === 1) return { q:tri + A + B + "＝" + D + E + "、" + B + C + "＝" + E + F + "、∠" + B + "＝∠" + E + " のとき、使う合同条件は？", ch:four(SAS, [S3, ASA, AA]), ex:"∠" + B + " は辺 " + A + B + " と辺 " + B + C + " の間の角なので「" + SAS + "」。" };
        if(t === 2) return { q:tri + B + C + "＝" + E + F + "、∠" + B + "＝∠" + E + "、∠" + C + "＝∠" + F + " のとき、使う合同条件は？", ch:four(ASA, [SAS, S3, AA]), ex:"辺 " + B + C + " とその両端の角 ∠" + B + "・∠" + C + " が等しいので「" + ASA + "」。" };
        if(t === 3) return { q:"∠" + C + "＝∠" + F + "＝90° の直角三角形 " + A + B + C + " と " + D + E + F + " で、" + A + B + "＝" + D + E + "、∠" + A + "＝∠" + D + " のとき、使う合同条件は？", ch:four(HA, [HS, SAS, AA]), ex:A + B + " と " + D + E + " は直角の向かいの辺（斜辺）。斜辺と1つの鋭角が等しいので「" + HA + "」。" };
        return { q:"∠" + C + "＝∠" + F + "＝90° の直角三角形 " + A + B + C + " と " + D + E + F + " で、" + A + B + "＝" + D + E + "、" + B + C + "＝" + E + F + " のとき、使う合同条件は？", ch:four(HS, [HA, S3, SAS]), ex:"斜辺 " + A + B + "＝" + D + E + " と、他の1辺 " + B + C + "＝" + E + F + " が等しいので「" + HS + "」。" }; }, 10);
    level(2, "m2_heikoshihenkei", "平行四辺形になるための条件",
      "四角形が平行四辺形になるのは、①2組の向かい合う辺がそれぞれ平行 ②2組の向かい合う辺がそれぞれ等しい ③2組の向かい合う角がそれぞれ等しい ④対角線がそれぞれの中点で交わる ⑤1組の向かい合う辺が平行で、その長さが等しい のどれかが成り立つとき。",
      "「1組の辺が平行で、もう1組の辺が等しい」は、等脚台形になることがあるので平行四辺形とはいえない。",
      function(){ var L = pk([["A","B","C","D"],["P","Q","R","S"],["E","F","G","H"]]);
        var rep = function(t){ return t.replace(/[ABCD]/g, function(ch){ return L["ABCD".indexOf(ch)]; }); };
        var Y = ["AB∥DC、AD∥BC", "AB＝DC、AD＝BC", "∠A＝∠C、∠B＝∠D", "対角線 AC と BD が、それぞれの中点で交わる", "AB∥DC、AB＝DC"].map(rep);
        var N = ["AB∥DC、AD＝BC", "AB＝AD、CB＝CD", "∠A＝∠B、∠C＝∠D", "対角線 AC と BD が垂直に交わる", "AC＝BD", "∠A＝∠C", "AB＝DC"].map(rep);
        var nm = "四角形 " + L.join(""), t = ri(0, 1);
        if(t === 0){ var y = pk(Y); return { q:nm + pk([" が、いつでも平行四辺形になるものは？", " について、平行四辺形であるといえるものは？"]), ch:[y].concat(sh(N).slice(0, 3)),
          ex:"「" + y + "」は、平行四辺形になるための条件にあてはまる。ほかは、台形・たこ形などになることがあるので、いつでも平行四辺形とはいえない。" }; }
        var w = pk(N); return { q:nm + pk([" が、平行四辺形になるとは<b>かぎらない</b>ものは？", " について、平行四辺形であるとは<b>いえない</b>ものは？"]), ch:[w].concat(sh(Y).slice(0, 3)),
          ex:"「" + w + "」だけでは、台形・たこ形などになることがあるので、平行四辺形になるとはかぎらない。ほかの3つは、平行四辺形になるための条件にあてはまる。" }; }, 10);

    [1,2,3].forEach(function(g){
      var levels = LV.filter(function(x){ return x.g===g; }).map(function(x){ return x.lv; }).filter(function(l){ return l.questions.length >= 8; });
      munits.push({ id:"jhm_" + g, name:"数学（中" + g + "の目安）", levelNote:levels.map(function(l){ return l.name.replace(/（.*）/, ""); }).join("・"), levels:levels });
    });
  })();
