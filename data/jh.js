/* 中学（岡山県の公立高校入試に向けた5教科）— まなびチェック
   ・index.html の mcZoneData を呼ぶだけ。教科のIDは index.html の ZONE_SUBJECTS と同じ（jh_eigo / jh_kokugo / jh_sugaku / jh_rika / jh_shakai）。
   ・どの問題にも学年の目安（cat に「中1」などを入れる）をつける。
   ・中身を足したら、index.html の ZONE_SUBJECTS のその教科に ready:true をつけ、node tools/data_ver.js を実行する。 */
mcZoneData("jh", {
  jh_eigo:   { units: [] },
  jh_kokugo: { units: [] },
  jh_sugaku: { units: [] },
  jh_rika:   { units: [] },
  jh_shakai: { units: [] }
});
