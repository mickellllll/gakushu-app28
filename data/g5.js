/* 小5のふり返り（6年生が復習として使う）— まなびチェック
   ・index.html の mcZoneData を呼ぶだけ。教科のIDは index.html の ZONE_SUBJECTS と同じ（g5_kokugo / g5_sansu / g5_rika / g5_shakai）。
   ・中身を足したら、index.html の ZONE_SUBJECTS のその教科に ready:true をつけ、node tools/data_ver.js を実行する。 */
mcZoneData("g5", {
  g5_kokugo: { units: [] },
  g5_sansu:  { units: [] },
  g5_rika:   { units: [] },
  g5_shakai: { units: [] }
});
