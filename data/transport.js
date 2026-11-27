/* バス・フェリー・空港アクセスなど（ETS以外の交通）
   times: 時刻表がある場合のみ。ない路線は freq（運行間隔）で表す。
   checked: 情報を確認した時期 */
App.data.transport = [
  {
    id: "penang-ferry", area: "ペナン", kind: "ship", name: "ペナン・フェリー（バタワース ⇄ ジョージタウン）",
    route: "バタワース（スルタン・アブドゥル・ハリム・ターミナル）⇄ ジョージタウン（ラジャ・トゥン・ウダ・ターミナル）",
    times: [["バタワース発", "6:30〜23:00"], ["ジョージタウン発", "7:00〜23:30"]],
    freq: "混む時間は20分ごと、それ以外は30分ごと", dur: "約15〜20分", fare: "大人 RM2",
    pay: "Touch 'n Go カード、窓口、オンライン", note: "バタワース側はETSの駅と直結。2/26の朝に使う。",
    checked: "2026年10月（Penang Port公式）", url: "https://penangport.gov.my/en/services/service/ferry-services",
  },
  {
    id: "rp-401", area: "ペナン", kind: "bus", name: "Rapid Penang 401 / 401E（空港 ⇄ ジョージタウン）",
    route: "ペナン空港 → ジョージタウン（コムタ、ウェルド・キー）",
    freq: "30分〜1時間に1本ほど", dur: "約1時間", fare: "RM2.70〜4前後",
    pay: "現金はおつりが出ないのでぴったり用意", note: "夜遅く着く日はGrab（約30〜40分、RM30前後）のほうが確実。",
    checked: "2025年の情報", url: "https://www.penang-traveltips.com/malaysia/penang/taking-the-bus.htm",
  },
  {
    id: "rp-204", area: "ペナン", kind: "bus", name: "Rapid Penang 204（コムタ → エアイタム・ペナンヒル）",
    route: "コムタ → エアイタム（極楽寺の最寄り）→ ペナンヒル下駅",
    freq: "20〜30分に1本ほど", dur: "約40分", fare: "RM2前後", pay: "現金（ぴったり）",
    note: "極楽寺はエアイタムで降りて徒歩10分。", checked: "2025年の情報", url: "https://www.penang-traveltips.com/malaysia/penang/taking-the-bus.htm",
  },
  {
    id: "rp-101", area: "ペナン", kind: "bus", name: "Rapid Penang 101（ウェルド・キー → バトゥ・フェリンギ）",
    route: "ウェルド・キー → コムタ → ガーニー → バトゥ・フェリンギ → テロッバハン",
    freq: "20〜30分に1本ほど", dur: "約40〜60分", fare: "RM2〜4前後", pay: "現金（ぴったり）",
    note: "", checked: "2025年の情報", url: "https://www.penang-traveltips.com/malaysia/penang/taking-the-bus.htm",
  },
  {
    id: "rp-cat", area: "ペナン", kind: "bus", name: "CAT（ジョージタウン中心部の無料バス）",
    route: "コムタ ⇄ ウェルド・キー ⇄ アルメニアン通り周辺を循環",
    freq: "10〜20分に1本ほど", dur: "", fare: "無料", pay: "", note: "世界遺産地区の移動に便利。運行状況は現地で確認。",
    checked: "2025年の情報", url: "https://www.penang-traveltips.com/malaysia/penang/taking-the-bus.htm",
  },
  {
    id: "taiping-sepetang", area: "ペラ", kind: "car", name: "タイピン ⇄ クアラスプタン",
    route: "タイピン駅 → クアラスプタン（約17km）",
    freq: "路線バス（Rapid Kamunting）は2021年に廃止", dur: "車で約20分", fare: "Grab RM20〜30前後（目安）",
    pay: "Grabアプリ", note: "帰りの車がつかまりにくい。行きのドライバーに待ってもらうか、チャーターにする。",
    checked: "2026年10月", url: "https://railtravelstation.com/rapid-kamunting/",
  },
  {
    id: "ipoh-tualang", area: "ペラ", kind: "car", name: "イポー ⇄ タンジュントゥアラン",
    route: "イポー旧市街 → タンジュントゥアラン（約35km）",
    freq: "便利な路線バスなし", dur: "車で約40分", fare: "Grab 片道 RM40〜60前後（目安）",
    pay: "Grabアプリ", note: "田舎なので帰りのGrabは来にくい。往復で頼むか、半日チャーター（約5,000〜8,000円/台）。", checked: "目安",
  },



  {
    id: "klia-ekspres", area: "KL", kind: "train", name: "KLIAエクスプレス（KLセントラル ⇄ 空港）",
    route: "KLセントラル ⇄ KLIA ターミナル1 / ターミナル2",
    freq: "15〜20分ごと", dur: "約30分", fare: "大人 RM65（2027年1月から値上げ後）。アプリ・公式サイトで買うと10%引き",
    pay: "窓口、公式アプリ、クレジットカードのタッチ決済", note: "今回はクランからチャーター車で直接空港へ行く予定なので、予備の手段。",
    checked: "2026年10月", url: "https://soyacincau.com/2026/10/01/klia-ekspres-and-transit-adult-fares-to-hit-rm65-starting-1st-january-2027/amp/",
  },
  {
    id: "komuter-batu", area: "KL", kind: "train", name: "KTMコミューター（KLセントラル → バトゥ洞窟）",
    route: "KLセントラル → バトゥ洞窟駅（終点）",
    freq: "30分〜1時間に1本ほど", dur: "約30分", fare: "RM2〜3前後", pay: "窓口、Touch 'n Go カード",
    note: "", checked: "目安",
  },
  {
    id: "komuter-klang", area: "KL", kind: "train", name: "KTMコミューター（KLセントラル → クラン）",
    route: "KLセントラル → クラン駅（ポートクラン線）",
    freq: "30分に1本ほど", dur: "約1時間", fare: "RM3〜5前後", pay: "窓口、Touch 'n Go カード",
    note: "今回はチャーター車で回る予定。", checked: "目安",
  },
  {
    id: "cameron-kl", area: "キャメロン・ハイランド", kind: "bus", name: "長距離バス タナ・ラタ → KL",
    route: "タナ・ラタのバスターミナル（Terminal Freesia）→ KLセントラル（Unititiの一部の便）→ TBS",
    times: [["Unititi Express", "8:30 / 9:45 / 10:45 / 13:30 / 14:45 / 16:45 / 17:30"], ["CS Travel", "8:30 / 11:00 / 13:30 / 16:30 / 18:00（TBS行き）"]],
    freq: "1日10本前後", dur: "約4〜4.5時間（渋滞すると延びる）", fare: "RM35前後（約1,400円）",
    pay: "12Go・Klook・バス会社のサイトで事前予約（当日は売り切れることがある）",
    note: "3/2は Unititi 13:30発（KLセントラル着17:45ごろ）の予定。定刻に出て、遅れると乗れない（払い戻しなし）。荷物は1人2個・合計15kgまで（Unititi）。時刻は予約サイトによって少しずつ違うので、予約画面で確認。車の貸し切りなら1台RM600前後で約4時間。",
    checked: "2026年10月（12Go・Klook・CheckMyBus）", url: "https://12go.asia/en/travel/tanah-rata/kuala-lumpur",
  },
  {
    id: "ipoh-cameron", area: "キャメロン・ハイランド", kind: "car", name: "イポー → 洞窟・川エビ → キャメロン（車の貸し切り）",
    route: "イポー → グア・テンプルン（約30分）→ タンジュントゥアラン（約40分）→ キャメロン・ハイランド（約1.5〜2時間）",
    freq: "貸し切り（宿かイポーの旅行会社に頼む）", dur: "移動だけで合計約3〜3.5時間", fare: "1日1〜1.5万円前後（目安・未確認）",
    pay: "現金かカード（事前に値段を決めておく）",
    note: "タンジュントゥアランからはGrabがつかまりにくく、洞窟で濡れた後の着替えや荷物もあるので貸し切りが楽。バスだけで行くなら、イポーのアマンジャヤ・バスターミナルからタナ・ラタ行きのバス（約2時間）があるが、洞窟と川エビは回れない。",
    checked: "2026年10月", url: "",
  },
];
