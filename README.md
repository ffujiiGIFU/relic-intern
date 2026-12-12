# Life Assist（仮）

> ひとりが知っている世界は、ほんの一部。働ける場所があるのに、あきらめてしまうことをなくしたい。

長く立つ・歩く仕事をまだ続けたい人が、「つらい動作」と「これがあれば働ける」と思うサポートを入力すると、
必要そうなサポートと、それを用意できる職場が提案されるWebアプリのプロトタイプです。
各職場は「必要な動作の条件」「過去に認識がズレた事例」「自分で試せる確認テスト」を先に示し、
本人の思い込みと実際に必要なサポートのズレに、マッチングの前に気づけるようにします。

## 検証したいこと
本人が「これがあれば働ける」と思っているサポートと、実際に働くために必要なサポートが一致しているか。

## ページ構成
| パス | 内容 |
| --- | --- |
| `/` | はじめに（サービスの説明、入力の開始） |
| `/check` | 本人の思いを入力（4問のステップ形式） |
| `/result` | 必要そうなサポートと、職場の提案 |
| `/workplaces/:id` | 職場の詳細（必要な動作とあなたの入力の比較、過去のズレ事例、確認テスト、まとめ） |

## ファイル構成
```
src/
  types.ts               型定義（SelfAssessment / Workplace / TestResult など）
  data/labels.ts         動作・サポート・仕事の表示名、選択肢
  data/workplaces.ts     サンプル職場3件
  lib/repository.ts      データの保存と読み込み（いまは localStorage）
  lib/matching.ts        サポートの提案、職場条件との比較
  components/ui/         Button / Card / Input / Dialog / Toast（shadcn/ui風）
  components/            Header / OptionButton
  pages/                 Home / Check / Result / WorkplaceDetail
```

## 開発
```bash
npm install
npm run dev
```

## Supabase に移すとき
- **`src/lib/repository.ts` だけ差し替える。** 画面は repository の関数（`getAssessment` / `saveAssessment` / `listWorkplaces` / `getWorkplace` / `listTestResults` / `upsertTestResult`）しか使っていません。
- テーブルは `src/types.ts` の `SelfAssessment` / `Workplace` / `TestResult` に合わせる。
- `test_results` には `(assessment_id, workplace_id, test_id)` のユニーク制約を付け、upsert する。
- 職場情報（`src/data/workplaces.ts`）は `workplaces` テーブルに移す。

## 今回作っていないもの
- やってみた結果・現場の方の意見の記録（厳しい確認はマッチングの後に行うため）
- ログイン、会社側の登録画面、専門家への相談、センサー連携、応募・問い合わせ
