/* 中学（岡山県の公立高校入試に向けた5教科）— まなびチェック
   ・index.html の mcZoneData を呼ぶ。教科のIDは index.html の ZONE_SUBJECTS と同じ（jh_eigo / jh_kokugo / jh_sugaku / jh_rika / jh_shakai）。
   ・どの問題にも学年の目安（cat に「中1」などを入れる）をつける。
   ・単語・熟語の選び方と並べ方は自作（市販の単語帳をまねない）。学年は教科書でよく出てくる時期の目安。
   ・このファイルは tools/jh_src/build_jh.py が単語リストから作る（リストを直したら作り直す）。
   ・中身を足したら、index.html の ZONE_SUBJECTS のその教科に ready:true をつけ、node tools/data_ver.js を実行する。 */
(function(){
  var POS = { "名":"名詞", "動":"動詞", "形":"形容詞", "副":"副詞", "前":"前置詞", "接":"接続詞", "代":"代名詞", "助":"助動詞", "疑":"疑問詞" };
  var W = { 1: "school|名|学校\nclass|名|授業・クラス\nclassroom|名|教室\nteacher|名|先生\nstudent|名|生徒・学生\nfriend|名|友だち\nfamily|名|家族\nfather|名|父\nmother|名|母\nbrother|名|兄・弟\nsister|名|姉・妹\nparent|名|親\ngrandfather|名|祖父\ngrandmother|名|祖母\nlibrary|名|図書館・図書室\ngym|名|体育館\nsubject|名|教科\nscience|名|理科・科学\nmath|名|数学\nmusic|名|音楽\nart|名|美術・芸術\nhistory|名|歴史\nhomework|名|宿題\nquestion|名|質問・問題\nanswer|名|答え\nnotebook|名|ノート\ndictionary|名|辞書\ndesk|名|机\nchair|名|いす\npicture|名|絵・写真\nmap|名|地図\nletter|名|手紙・文字\nname|名|名前\nnumber|名|数・番号\nword|名|単語・言葉\npage|名|ページ\nmorning|名|朝・午前\nafternoon|名|午後\nevening|名|夕方・晩\nnight|名|夜\nweek|名|週\nweekend|名|週末\nmonth|名|月（暦の）\nyear|名|年\nhour|名|1時間\nminute|名|分（時間の）\nbreakfast|名|朝食\nlunch|名|昼食\ndinner|名|夕食\nfood|名|食べ物\nwater|名|水\nbread|名|パン\nrice|名|米・ごはん\nfruit|名|果物\nvegetable|名|野菜\negg|名|卵\nsport|名|スポーツ\nteam|名|チーム\nclub|名|部・クラブ\nmember|名|一員・メンバー\nplayer|名|選手\ngame|名|試合・ゲーム\npark|名|公園\nstation|名|駅\nstore|名|店\nhospital|名|病院\nhouse|名|家・住宅\nroom|名|部屋\nkitchen|名|台所\ngarden|名|庭\ncity|名|市・都市\ntown|名|町\ncountry|名|国・いなか\nworld|名|世界\nriver|名|川\nmountain|名|山\nsea|名|海\nsky|名|空\nflower|名|花\ntree|名|木\nanimal|名|動物\nbird|名|鳥\nfish|名|魚|複数形も fish\ncar|名|車\nbike|名|自転車\nbus|名|バス\ntrain|名|電車・列車\nmoney|名|お金\nbirthday|名|誕生日\npresent|名|贈り物・プレゼント\nparty|名|パーティー\nvacation|名|休暇\nseason|名|季節\nspring|名|春\nsummer|名|夏\nfall|名|秋\nwinter|名|冬\nweather|名|天気\nrain|名|雨\nsnow|名|雪\ncolor|名|色\nsong|名|歌\nmovie|名|映画\npeople|名|人々\nman|名|男性|複数形は men\nwoman|名|女性|複数形は women\nchild|名|子ども|複数形は children\nboy|名|男の子・少年\ngirl|名|女の子・少女\nbaby|名|赤ちゃん\ndoctor|名|医者\nfestival|名|祭り\ntemple|名|寺\nshrine|名|神社\nJanuary|名|1月\nFebruary|名|2月\nMarch|名|3月\nApril|名|4月\nMay|名|5月\nJune|名|6月\nJuly|名|7月\nAugust|名|8月\nSeptember|名|9月\nOctober|名|10月\nNovember|名|11月\nDecember|名|12月\nSunday|名|日曜日\nMonday|名|月曜日\nTuesday|名|火曜日\nWednesday|名|水曜日\nThursday|名|木曜日\nFriday|名|金曜日\nSaturday|名|土曜日\nhave|動|持っている・食べる|過去形は had\nlike|動|好きである\nplay|動|（スポーツを）する・（楽器を）演奏する\nstudy|動|勉強する\nread|動|読む|過去形は read（発音は［レッド］）\nwrite|動|書く|過去形は wrote\nspeak|動|話す|過去形は spoke\nlisten|動|聞く（耳をかたむける）\nhear|動|聞こえる|過去形は heard\nsee|動|見える・会う|過去形は saw\nlook|動|見る（目を向ける）\nwatch|動|（じっと）見る・観察する\ngo|動|行く|過去形は went\ncome|動|来る|過去形は came\nget|動|手に入れる・着く|過去形は got\nmake|動|作る|過去形は made\ntake|動|取る・連れていく|過去形は took\ngive|動|与える|過去形は gave\nuse|動|使う\nknow|動|知っている|過去形は knew\nthink|動|思う・考える|過去形は thought\nwant|動|ほしい\nneed|動|必要とする\nlive|動|住む\neat|動|食べる|過去形は ate\ndrink|動|飲む|過去形は drank\ncook|動|料理する\nhelp|動|手伝う・助ける\nclean|動|そうじする\nwash|動|洗う\nopen|動|開ける\nclose|動|閉める\nsit|動|すわる|過去形は sat\nstand|動|立つ|過去形は stood\nwalk|動|歩く\nrun|動|走る|過去形は ran\nswim|動|泳ぐ|過去形は swam\nsing|動|歌う|過去形は sang\ndance|動|おどる\ndraw|動|（線で絵を）かく|過去形は drew\nvisit|動|訪問する\nenjoy|動|楽しむ\nstart|動|始める\nfinish|動|終える\npractice|動|練習する\nbuy|動|買う|過去形は bought\nteach|動|教える|過去形は taught\nlearn|動|学ぶ・習い覚える\nsay|動|言う|過去形は said\ntell|動|伝える・話して聞かせる|過去形は told\nask|動|たずねる\ncall|動|電話する・呼ぶ\nwait|動|待つ\nstay|動|滞在する・とどまる\nmeet|動|出会う|過去形は met\nfind|動|見つける|過去形は found\ntry|動|ためす・やってみる\nlove|動|愛する・大好きである\nsleep|動|眠る|過去形は slept\nput|動|置く|過去形も put\ncarry|動|運ぶ\ncatch|動|つかまえる|過去形は caught\nclimb|動|登る\nleave|動|去る・出発する|過去形は left\nbig|形|大きい\nsmall|形|小さい\nlong|形|長い\nshort|形|短い・背が低い\ntall|形|背が高い\nnew|形|新しい\nold|形|古い・年をとった\nyoung|形|若い\ngood|形|よい|比較級は better、最上級は best\nbad|形|悪い|比較級は worse、最上級は worst\nhappy|形|幸せな・うれしい\nsad|形|悲しい\nbusy|形|いそがしい\nfree|形|ひまな・自由な\nhungry|形|空腹の\ntired|形|つかれた\nhot|形|暑い・熱い\ncold|形|寒い・冷たい\nwarm|形|あたたかい\ncool|形|すずしい・かっこいい\nbeautiful|形|美しい\ncute|形|かわいい\nkind|形|親切な\nfamous|形|有名な\ninteresting|形|おもしろい・興味深い\neasy|形|簡単な\ndifficult|形|難しい\nfast|形|速い\nearly|形|（時刻・時期が）早い\nlate|形|おくれた・おそい\nmany|形|（数が）多くの\nmuch|形|（量が）多くの\nfavorite|形|お気に入りの\nevery|形|毎〜・すべての\nother|形|ほかの\nright|形|正しい・右の\nleft|形|左の\nhigh|形|高い\nvery|副|とても\nreally|副|本当に\nalso|副|〜もまた\noften|副|よく・しばしば\nalways|副|いつも\nusually|副|ふつうは・たいてい\nsometimes|副|ときどき\nnever|副|決して〜ない\nhere|副|ここに\nthere|副|そこに\nnow|副|今\nthen|副|そのとき・それから\nagain|副|もう一度\ntogether|副|いっしょに\nonly|副|〜だけ\nsoon|副|すぐに\nin|前|〜の中に\non|前|〜の上に・〜（日付・曜日）に\nat|前|〜（地点・時刻）に\nfrom|前|〜から\nwith|前|〜といっしょに\nabout|前|〜について\nbefore|前|〜の前に（時間）\nafter|前|〜のあとに\nnear|前|〜の近くに\nunder|前|〜の下に\nwhat|疑|何\nwho|疑|だれ\nwhose|疑|だれの\nwhich|疑|どちら・どれ\nwhen|疑|いつ\nwhere|疑|どこ\nwhy|疑|なぜ\nhow|疑|どのように・どうやって\nand|接|そして・〜と…\nbut|接|しかし\nor|接|または\nso|接|だから", 2: "become|動|〜になる|過去形は became\nbegin|動|始まる・始める|過去形は began\nbring|動|持ってくる・連れてくる|過去形は brought\nbuild|動|建てる|過去形は built\nchoose|動|選ぶ|過去形は chose\ndecide|動|決める\nbelieve|動|信じる\nborrow|動|借りる\nlend|動|貸す|過去形は lent\nbreak|動|こわす|過去形は broke\nforget|動|忘れる|過去形は forgot\nremember|動|覚えている・思い出す\nunderstand|動|理解する|過去形は understood\nsend|動|送る|過去形は sent\nspend|動|（時間・お金を）使う・過ごす|過去形は spent\nwin|動|勝つ|過去形は won\nlose|動|負ける・失う|過去形は lost\ngrow|動|育つ・育てる|過去形は grew\nhope|動|望む・願う\nplan|動|計画する\ntravel|動|旅行する\nmove|動|動かす・引っこす\nchange|動|変える・変わる\ncollect|動|集める\nworry|動|心配する\ncry|動|泣く・さけぶ\nlaugh|動|（声を出して）笑う\nsmile|動|ほほえむ\nagree|動|賛成する\ninvite|動|招待する\nintroduce|動|紹介する\nexplain|動|説明する\nshare|動|分け合う・共有する\nsave|動|救う・節約する\njoin|動|参加する・加わる\nhold|動|手に持つ・開催する|過去形は held\nfeel|動|感じる|過去形は felt\nkeep|動|保つ・持ち続ける|過去形は kept\nshow|動|見せる・示す|過去形は showed\nturn|動|曲がる・回す\nfollow|動|ついていく・従う\nhappen|動|起こる\ndie|動|死ぬ\nfall|動|落ちる|過去形は fell\nhurt|動|傷つける・痛む|過去形も hurt\nprepare|動|準備する\nsolve|動|解く・解決する\nreturn|動|帰る・返す\nreach|動|〜に着く・届く\nreceive|動|受け取る\nwear|動|身につけている|過去形は wore\nthrow|動|投げる|過去形は threw\ndrive|動|運転する|過去形は drove\nride|動|（乗り物に）乗る|過去形は rode\npay|動|支払う|過去形は paid\ncut|動|切る|過去形も cut\nmean|動|意味する|過去形は meant\nwake|動|目を覚ます|過去形は woke\narrive|動|到着する\ncheer|動|応援する・元気づける\nfight|動|戦う|過去形は fought\nkill|動|殺す\npick|動|つみ取る・選ぶ\npass|動|手わたす・合格する・通り過ぎる\npoint|動|指さす\ncheck|動|確かめる\nadd|動|加える\nidea|名|考え・アイデア\nplan|名|計画\nproblem|名|問題（解決すべきこと）\nreason|名|理由\nexample|名|例\nfuture|名|未来・将来\ndream|名|夢\njob|名|仕事・職\nwork|名|仕事・作品\nlife|名|生活・生命・人生|複数形は lives\nway|名|道・方法\nstory|名|物語・話\nculture|名|文化\nlanguage|名|言語\nnature|名|自然\nearth|名|地球\nforest|名|森林\nisland|名|島\nbeach|名|浜辺\nvillage|名|村\nbuilding|名|建物\nmuseum|名|博物館・美術館\nzoo|名|動物園\nairport|名|空港\nrestaurant|名|レストラン\nhotel|名|ホテル\nprice|名|値段\npart|名|部分\ntrip|名|旅行\nnews|名|ニュース・知らせ\nmessage|名|伝言・メッセージ\nvolunteer|名|ボランティア\nevent|名|行事・出来事\nspeech|名|スピーチ・演説\ncontest|名|コンテスト\nchance|名|機会\nmistake|名|まちがい\nhealth|名|健康\nheart|名|心臓・心\nhand|名|手\nhead|名|頭\nface|名|顔\neye|名|目\near|名|耳\nmouth|名|口\nbody|名|体\nleg|名|脚\nfoot|名|足|複数形は feet\ntooth|名|歯|複数形は teeth\nvoice|名|声\nsound|名|音\nconcert|名|演奏会・コンサート\nticket|名|切符・チケット\nrule|名|規則・ルール\naccident|名|事故\nfire|名|火・火事\nwar|名|戦争\npeace|名|平和\nwind|名|風\nsun|名|太陽\nmoon|名|月（天体の）\nstar|名|星\npaper|名|紙\nbox|名|箱\nbottle|名|びん\nhobby|名|趣味\nfun|名|楽しみ・おもしろいこと\ninformation|名|情報\nexperience|名|経験\ngroup|名|集団・グループ\nuniform|名|制服\nlesson|名|授業・けいこ\nsentence|名|文\noffice|名|事務所・会社\narea|名|地域\nside|名|側・面\nend|名|終わり・はし\ntop|名|頂上・いちばん上\ndifferent|形|ちがった・さまざまな\nsame|形|同じ\nimportant|形|大切な・重要な\nnecessary|形|必要な\nuseful|形|役に立つ\nspecial|形|特別な\npossible|形|可能な\nstrong|形|強い\nweak|形|弱い\nrich|形|金持ちの・豊かな\npoor|形|貧しい・かわいそうな\nheavy|形|重い\nlight|形|軽い・明るい\ndark|形|暗い\nbright|形|明るい・かがやいている\nclean|形|きれいな・清潔な\ndirty|形|よごれた\nquiet|形|静かな\nsafe|形|安全な\ndangerous|形|危険な\nsick|形|病気の\nglad|形|うれしい\nsorry|形|すまなく思って・残念で\nafraid|形|こわがって\ncareful|形|注意深い\nsurprised|形|おどろいた\nexcited|形|わくわくした\ninterested|形|興味をもった\nwonderful|形|すばらしい\ndelicious|形|とてもおいしい\nexpensive|形|高価な\ncheap|形|安い\nenough|形|十分な\nfew|形|（数が）ほとんどない・少しの\nreal|形|本当の・現実の\ntrue|形|本当の・真実の\nwrong|形|まちがった・具合が悪い\nforeign|形|外国の\ninternational|形|国際的な\npopular|形|人気のある\nsimple|形|単純な・簡単な\nfine|形|元気な・晴れた\nsure|形|確信して\nready|形|準備ができて\nlarge|形|大きい・広い\nlow|形|低い\nfull|形|いっぱいの\nempty|形|からの\nonce|副|1度・かつて\nlater|副|あとで\nsomeday|副|いつか（未来の）\nabroad|副|外国に\nalmost|副|ほとんど\nmaybe|副|たぶん・もしかすると\nfinally|副|ついに・最後に\nsuddenly|副|突然\neven|副|〜でさえ\nquickly|副|すばやく\neasily|副|簡単に\ncarefully|副|注意深く\naway|副|はなれて\nbecause|接|なぜなら〜だから\nif|接|もし〜なら\nwhile|接|〜する間に\nuntil|接|〜するまで（ずっと）\nthough|接|〜だけれども\nthat|接|〜ということ\nduring|前|〜の間に（期間）\nwithout|前|〜なしで\nthrough|前|〜を通って\namong|前|（3つ以上）の間で\nacross|前|〜を横切って\nalong|前|〜にそって\nbehind|前|〜の後ろに\nbetween|前|（2つ）の間に\nover|前|〜の上方に・〜をこえて\ninto|前|〜の中へ\nmust|助|〜しなければならない\nshould|助|〜すべきである\nmay|助|〜してもよい・〜かもしれない\nwill|助|〜だろう・〜するつもりだ", 3: "develop|動|発達させる・開発する\ndiscover|動|発見する\ninvent|動|発明する\nproduce|動|生産する\nincrease|動|増える・増やす\ndecrease|動|減る・減らす\nreduce|動|減らす（量を小さくする）\nrecycle|動|リサイクルする・再利用する\nprotect|動|守る・保護する\ndestroy|動|破壊する\nsurvive|動|生き残る\nrespect|動|尊敬する・尊重する\nrealize|動|（はっきり）気づく・実現する\nnotice|動|気がつく\nexpress|動|表現する\nimagine|動|想像する\noffer|動|申し出る・提供する\nsupport|動|支える・支援する\nencourage|動|はげます\ncontinue|動|続ける・続く\ndepend|動|頼る・〜しだいである\nimprove|動|よくする・改善する\ncreate|動|創り出す\nresearch|動|研究する・調査する\ncompare|動|比べる\nconsider|動|よく考える\ntranslate|動|翻訳する\ncommunicate|動|意思を伝え合う\nsuffer|動|苦しむ\nrise|動|上がる・のぼる|過去形は rose\nraise|動|上げる・育てる\nspread|動|広がる・広げる|過去形も spread\nsteal|動|盗む|過去形は stole\nhide|動|かくす・かくれる|過去形は hid\nshake|動|ふる・ゆれる|過去形は shook\nbelong|動|属する\nexist|動|存在する\nprefer|動|〜のほうを好む\nallow|動|許す・許可する\nrequire|動|必要とする（強く求める）\nreplace|動|取りかえる\ngraduate|動|卒業する\ngather|動|集まる・集める\nwaste|動|むだにする\nsociety|名|社会\nenvironment|名|環境\npollution|名|汚染\nresource|名|資源\ntechnology|名|科学技術\ncommunication|名|意思の伝え合い・通信\ngovernment|名|政府\npopulation|名|人口\nopinion|名|意見\nsituation|名|状況\nsolution|名|解決策\ndisaster|名|災害\nearthquake|名|地震\nenergy|名|エネルギー\nelectricity|名|電気\nclimate|名|気候\ntemperature|名|温度・気温\ngarbage|名|生ごみ・ごみ\npoverty|名|貧困\neducation|名|教育\ngeneration|名|世代\ncitizen|名|市民\ncommunity|名|地域社会\ntradition|名|伝統\ncustom|名|習慣（社会の）\nceremony|名|式典\nvalue|名|価値\npurpose|名|目的\ngoal|名|目標・ゴール\neffort|名|努力\nability|名|能力\nskill|名|技能・腕前\nknowledge|名|知識\nadvice|名|助言\ndecision|名|決定・決心\ndiscussion|名|話し合い\nproject|名|計画・事業\npresentation|名|発表\nresult|名|結果\ncause|名|原因\nfact|名|事実\nmind|名|心・精神\nfeeling|名|感情・気持ち\nmemory|名|記憶・思い出\ncourage|名|勇気\nfriendship|名|友情\ncentury|名|世紀\npatient|名|患者\nscientist|名|科学者\nengineer|名|技術者\nstaff|名|職員・スタッフ\nguest|名|客（招かれた）\ncustomer|名|客（店の）\ntraveler|名|旅行者\nproduct|名|製品\nfactory|名|工場\nmaterial|名|材料・素材\nplastic|名|プラスチック\noil|名|油・石油\ngas|名|気体・ガス\ndesert|名|砂漠\nocean|名|大洋・海\nplanet|名|惑星\nspace|名|宇宙・空間\ncrop|名|作物\nhunger|名|空腹・飢え\nsafety|名|安全\ndanger|名|危険\nrole|名|役割\ntype|名|型・種類\nkind|名|種類\nstep|名|一歩・段階\nhabit|名|くせ・習慣（個人の）\nglobal|形|地球規模の\nlocal|形|地元の・地域の\nsocial|形|社会の\nnatural|形|自然の\nhuman|形|人間の\nmodern|形|現代の\nancient|形|古代の\ncommon|形|共通の・ふつうの\nvarious|形|さまざまな\nserious|形|深刻な・真剣な\npositive|形|前向きな・積極的な\nnegative|形|否定的な・消極的な\ncomfortable|形|心地よい\nconvenient|形|便利な\nfamiliar|形|よく知られた・親しい\ntraditional|形|伝統的な\nenvironmental|形|環境の\neffective|形|効果的な\nunique|形|独特の\nproud|形|ほこりに思う\nnervous|形|緊張して\nlonely|形|ひとりぼっちの・さびしい\nequal|形|等しい・平等な\nfair|形|公平な\nrare|形|めずらしい\nordinary|形|ふつうの・平凡な\nsmart|形|頭のよい\nhonest|形|正直な\npolite|形|礼儀正しい\nfriendly|形|友好的な・人なつこい\nhealthy|形|健康な\nhelpful|形|役に立つ・助けになる\npeaceful|形|平和な\npowerful|形|強力な\nalready|副|すでに・もう\nyet|副|（否定文で）まだ・（疑問文で）もう\never|副|今までに\nrecently|副|最近\nactually|副|実際は\nespecially|副|特に\nhowever|副|しかしながら\ninstead|副|その代わりに\nprobably|副|たぶん・おそらく\ncertainly|副|確かに\nperhaps|副|もしかすると\nanyway|副|とにかく\nsince|前|〜以来\nagainst|前|〜に反対して・〜に対して\nbeyond|前|〜の向こうに・〜をこえて\nunless|接|〜しないかぎり\nalthough|接|〜だけれども\nwhether|接|〜かどうか" };
  var IDIOMS = "1|get up|起きる\n1|go to bed|寝る\n1|go to school|学校へ行く\n1|come home|帰宅する\n1|look at 〜|〜を見る\n1|listen to 〜|〜を聞く\n1|wait for 〜|〜を待つ\n1|talk with 〜|〜と話す\n1|go shopping|買い物に行く\n1|take a picture|写真をとる\n1|have a good time|楽しい時をすごす\n1|a lot of 〜|たくさんの〜\n1|at home|家で\n1|after school|放課後\n1|every day|毎日\n1|over there|向こうに\n1|of course|もちろん\n1|for example|たとえば\n1|in the morning|午前中に\n1|at night|夜に\n1|be from 〜|〜の出身である\n1|like to 〜|〜するのが好きだ\n1|want to 〜|〜したい\n1|sit down|すわる\n1|stand up|立ち上がる\n1|right now|ちょうど今\n1|a little|少し\n1|look for 〜|〜をさがす\n1|help 人 with 〜|人の〜を手伝う\n1|take care of 〜|〜の世話をする\n1|be good at 〜|〜が得意だ\n1|each other|おたがい\n1|come back|もどってくる\n1|thank you for 〜|〜をありがとう\n1|How about 〜?|〜はどうですか\n2|be going to 〜|〜するつもりだ\n2|have to 〜|〜しなければならない\n2|be able to 〜|〜することができる\n2|be interested in 〜|〜に興味がある\n2|be afraid of 〜|〜をこわがる\n2|be famous for 〜|〜で有名である\n2|be late for 〜|〜におくれる\n2|be proud of 〜|〜をほこりに思う\n2|be surprised at 〜|〜におどろく\n2|be kind to 〜|〜に親切である\n2|be ready for 〜|〜の準備ができている\n2|be full of 〜|〜でいっぱいだ\n2|be different from 〜|〜とちがう\n2|look forward to 〜|〜を楽しみに待つ\n2|look like 〜|〜のように見える\n2|get to 〜|〜に着く\n2|arrive at 〜|〜に到着する\n2|get on 〜|（乗り物）に乗る\n2|get off 〜|（乗り物）を降りる\n2|try to 〜|〜しようとする\n2|decide to 〜|〜することに決める\n2|need to 〜|〜する必要がある\n2|hear about 〜|〜について聞く\n2|hear from 〜|〜から便りがある\n2|think about 〜|〜について考える\n2|talk about 〜|〜について話す\n2|agree with 〜|〜に賛成する\n2|ask 人 to 〜|人に〜するようにたのむ\n2|tell 人 to 〜|人に〜するように言う\n2|stop 〜ing|〜するのをやめる\n2|finish 〜ing|〜し終える\n2|enjoy 〜ing|〜して楽しむ\n2|go 〜ing|〜しに行く\n2|for the first time|初めて\n2|at first|最初は\n2|at last|ついに\n2|all over the world|世界中で\n2|in front of 〜|〜の前に\n2|next to 〜|〜のとなりに\n2|far from 〜|〜から遠い\n2|between A and B|AとBの間に\n2|both A and B|AもBも両方\n2|not only A but also B|AだけでなくBも\n2|either A or B|AかBのどちらか\n2|as 〜 as …|…と同じくらい〜\n2|more and more|ますます多くの\n2|one day|ある日\n2|some day|いつか\n2|a few|少数の\n2|a piece of 〜|1つの〜・1切れの〜\n2|in the future|将来\n2|on the way|とちゅうで\n2|at that time|そのとき\n2|by the way|ところで\n2|because of 〜|〜のために（原因）\n2|thanks to 〜|〜のおかげで\n2|so 〜 that …|とても〜なので…\n3|too 〜 to …|〜すぎて…できない\n3|〜 enough to …|…するのに十分〜\n3|It is 〜 for 人 to …|人が…するのは〜だ\n3|want 人 to 〜|人に〜してほしい\n3|help 人 〜|人が〜するのを手伝う\n3|let 人 〜|人に〜させてやる\n3|make 人 〜|人に（むりに）〜させる\n3|be made of 〜|〜でできている（材料）\n3|be made from 〜|〜から作られる（原料）\n3|be known to 〜|〜に知られている\n3|be covered with 〜|〜でおおわれている\n3|be filled with 〜|〜で満たされている\n3|be used to 〜ing|〜するのに慣れている\n3|be worried about 〜|〜のことを心配している\n3|be tired of 〜|〜にあきている\n3|be satisfied with 〜|〜に満足している\n3|take part in 〜|〜に参加する\n3|depend on 〜|〜に頼る\n3|come true|実現する\n3|give up|あきらめる\n3|grow up|成長する\n3|pick up|拾い上げる\n3|put on 〜|〜を身につける\n3|take off 〜|〜をぬぐ\n3|turn on 〜|（電気など）をつける\n3|turn off 〜|（電気など）を消す\n3|find out|（調べて）わかる\n3|throw away|捨てる\n3|run away|逃げる\n3|be in trouble|困っている\n3|make friends with 〜|〜と友だちになる\n3|make a mistake|まちがいをする\n3|make a speech|スピーチをする\n3|keep 〜ing|〜し続ける\n3|be afraid to 〜|こわくて〜できない\n3|so far|今までのところ\n3|as soon as 〜|〜するとすぐに\n3|in fact|実は\n3|instead of 〜|〜の代わりに\n3|such as 〜|たとえば〜のような\n3|as a result|その結果\n3|in order to 〜|〜するために\n3|according to 〜|〜によれば\n3|a kind of 〜|一種の〜\n3|a number of 〜|いくつかの〜・多くの〜\n3|at least|少なくとも\n3|little by little|少しずつ\n3|for a long time|長い間\n3|one another|おたがい\n3|have been to 〜|〜へ行ったことがある\n3|have never 〜|一度も〜したことがない\n3|Have you ever 〜?|今までに〜したことがありますか\n3|Why don't you 〜?|〜してはどうですか\n3|Shall we 〜?|（いっしょに）〜しましょうか\n3|Would you like 〜?|〜はいかがですか";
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
