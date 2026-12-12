import type { Workplace } from "@/types";

/** サンプル職場。本番では会社が登録した情報に置き換える */
export const SAMPLE_WORKPLACES: Workplace[] = [
  {
    id: "supermarket-midori",
    name: "みどりスーパー 駅前店",
    job_type: "sales",
    area: "東京都・駅から徒歩3分",
    summary: "午前中の品出しと売り場づくり。1日4時間から、週3日でもOKです。",
    required_conditions: [
      { motion: "stand", text: "品出しで1回60分ほど立ち続けます", minutes: 60 },
      { motion: "walk", text: "倉庫と売り場を1日300mほど往復します", meters: 300 },
      { motion: "squat", text: "下の段に商品を並べるとき、しゃがむ動作があります" },
    ],
    available_supports: ["chair", "breaks", "short_shift", "cart", "knee_support"],
    mismatch_cases: [
      {
        believed: "膝サポーターがあれば品出しは大丈夫だと思っていた",
        actual: "実際は前かがみの姿勢が続き、膝より腰がつらくなった。低い台に座って作業する形に変えて続けられた",
      },
      {
        believed: "4時間なら立っていられると思っていた",
        actual: "連続で立つと2時間目から足がむくんだ。60分ごとに5分座る休憩を入れて解決した",
      },
    ],
    self_tests: [
      { id: "stand60", title: "60分立ち続けられるか", instruction: "台所や窓ぎわで、60分立ったまま過ごしてみてください。途中で痛みやだるさが出ないか確かめます。" },
      { id: "squat10", title: "しゃがんで立つを10回できるか", instruction: "椅子や机に手をついてもOK。しゃがんで立ち上がる動作を10回くり返してみてください。" },
      { id: "walk300", title: "300m歩いた後も足が重くないか", instruction: "近所を5分ほど歩いてみてください。歩いた後に足が重くならないか確かめます。" },
    ],
  },
  {
    id: "kitchen-hinata",
    name: "定食屋 ひなた",
    job_type: "cooking",
    area: "神奈川県・住宅街",
    summary: "ランチタイムの仕込みと調理補助。ベテランの経験を活かせる職場です。",
    required_conditions: [
      { motion: "stand", text: "仕込み中は30分ほど立って作業します", minutes: 30 },
      { motion: "lift", text: "5kgほどの食材や鍋を持ち上げる場面があります" },
      { motion: "walk", text: "厨房の中を移動します（1日100mほど）", meters: 100 },
    ],
    available_supports: ["chair", "task_share", "breaks", "short_shift"],
    mismatch_cases: [
      {
        believed: "座って仕込みができれば、ずっと働けると思っていた",
        actual: "座る作業は問題なかったが、重い鍋を運ぶときに腰を痛めかけた。重い物は他のスタッフが運ぶルールにして続けられた",
      },
      {
        believed: "短時間なら休憩はいらないと思っていた",
        actual: "ランチの忙しい時間に休めず、手首が疲れた。ピークの前に10分休む形にした",
      },
    ],
    self_tests: [
      { id: "stand30", title: "30分立って手を動かせるか", instruction: "台所で30分、野菜を切るなど手を動かしながら立ってみてください。" },
      { id: "lift5", title: "5kgを腰の高さまで持ち上げられるか", instruction: "5kgのお米袋などを、床から腰の高さまで持ち上げてみてください。無理はしないでください。" },
    ],
  },
  {
    id: "security-sakura",
    name: "さくらモール 施設警備",
    job_type: "security",
    area: "埼玉県・大型商業施設",
    summary: "入口での立哨と館内の巡回。巡回はカートや休憩所を使えます。",
    required_conditions: [
      { motion: "stand", text: "入口での立哨は1回120分です", minutes: 120 },
      { motion: "walk", text: "館内の巡回で1回1kmほど歩きます", meters: 1000 },
      { motion: "stairs", text: "非常階段の点検で、2階分の階段を上り下りします" },
    ],
    available_supports: ["breaks", "knee_support", "short_shift", "cart"],
    mismatch_cases: [
      {
        believed: "歩くのは得意なので巡回は問題ないと思っていた",
        actual: "歩くことより、入口で2時間立ち続ける方がつらかった。立哨と巡回を1時間ずつ交代する形に変えた",
      },
      {
        believed: "アシストスーツを着れば階段も平気だと思っていた",
        actual: "下りの階段で膝に負担がかかった。階段の点検だけ他のスタッフと分担した",
      },
    ],
    self_tests: [
      { id: "stand120", title: "2時間立っていられるか", instruction: "途中で座らずに、立ったまま2時間過ごせるか試してみてください。" },
      { id: "walk1k", title: "1km歩いても平気か", instruction: "15分ほど歩いてみてください。歩いた後に膝や足が痛くならないか確かめます。" },
      { id: "stairs2", title: "階段2階分を上り下りできるか", instruction: "手すりを使って、階段を2階分上り下りしてみてください。" },
    ],
  },
];
