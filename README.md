# Life Assist（仮）

> ひとりが知っている世界は、ほんの一部。働ける場所があるのに、あきらめてしまうことをなくしたい。

動作のサポートがあればまだ働ける人と、そのサポートを用意できる職場を、「お試しで働く」場につなぐマッチングサービスのプロトタイプです。
各職場は「必要な動作の条件」「過去に認識が違った事例」「自分で試せる確認テスト」を先に示し、
本人が自分の認識とのズレに気づいたうえで、お試しに申し込めるようにします。

## 検証したいこと
「ここなら可能かも」と示された職場に応募するとき、本人の「できる」という認識と、実際にできることが一致しているか。
本当の確認は現場でのお試しで行い、このアプリは「お試しで働いてみたい」を押すところまでを担います。

## ページ構成
| パス | 内容 |
| --- | --- |
| `/` | はじめに（サービスの説明、入力の開始） |
| `/check` | 本人の思いを入力（4問のステップ形式） |
| `/result` | 必要そうなサポートと、職場の提案 |
| `/workplaces/:id` | 職場の詳細（必要な動作とあなたの入力の比較、過去の事例への反応、確認テスト、お試しの内容、申し込み） |
| `/trial/:workplaceId` | 申し込み完了（お試しの当日に確かめること） |

## ファイル構成
```
src/
  types.ts               型定義（SelfAssessment / Workplace / TestResult / CaseReaction / TrialRequest）
  data/labels.ts         動作・サポート・仕事の表示名、選択肢
  data/workplaces.ts     サンプル職場3件
  lib/repository.ts      データの保存と読み込み（いまは localStorage）
  lib/matching.ts        サポートの提案、職場条件との比較
  components/ui/         Button / Card / Input / Dialog / Toast（shadcn/ui風）
  components/            Header / OptionButton / TrialChecklist
  pages/                 Home / Check / Result / WorkplaceDetail / Trial
```

## 開発
```bash
npm install
npm run dev
```

## Supabase に移すとき
- **`src/lib/repository.ts` だけ差し替える。** 画面は repository の関数（`getAssessment` / `saveAssessment` / `listWorkplaces` / `getWorkplace` / `listTestResults` / `upsertTestResult` / `listCaseReactions` / `upsertCaseReaction` / `createTrialRequest` / `listTrialRequests`）しか使っていません。
- テーブルは `src/types.ts` の `SelfAssessment` / `Workplace` / `TestResult` / `CaseReaction` / `TrialRequest` に合わせる。
- ユニーク制約：`test_results (assessment_id, workplace_id, test_id)`、`case_reactions (assessment_id, workplace_id, case_id)`、`trial_requests (assessment_id, workplace_id)`。それぞれ upsert する。
- Supabase に移すと、お試しの申し込みが運営・職場に届くようになる（いまは端末内に保存するだけ）。
- 職場情報（`src/data/workplaces.ts`）は `workplaces` テーブルに移す。

## 今回作っていないもの（理由）
- お試し後の結果と現場の方の意見の記録：まずマッチングが必要なため
- ログイン：お試しの申し込みは名前と連絡先で足りるため
- 会社の登録画面：まずはサンプル職場で本人が動くかを確かめるため
- 専門家への相談：お試しでの現場の方の意見で代わりになるため
- センサーで体を測る：Webアプリでは作れず、まずマッチングが先なため
- ものづくり企業への情報提供：データが集まり、同意の仕組みができてからのため
