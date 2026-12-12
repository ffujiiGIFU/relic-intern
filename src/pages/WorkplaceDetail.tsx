import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertTriangle, ArrowDown, CheckCircle2, HelpCircle, Sparkles } from "lucide-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MOTION_LABELS, SUPPORT_LABELS } from "@/data/labels";
import { getAssessment, getWorkplace, listTestResults, upsertTestResult } from "@/lib/repository";
import { allNeededSupports, checkConditions } from "@/lib/matching";
import { cn } from "@/lib/utils";
import type { SelfAssessment, TestResultValue, Workplace } from "@/types";

const RESULT_OPTIONS: { value: TestResultValue; label: string; active: string }[] = [
  { value: "ok", label: "できた", active: "border-brand bg-brand text-white" },
  { value: "unsure", label: "わからない", active: "border-muted bg-muted text-white" },
  { value: "ng", label: "むずかしい", active: "border-caution bg-caution text-ink" },
];

export default function WorkplaceDetail() {
  const { id = "" } = useParams();
  const [workplace, setWorkplace] = useState<Workplace | null | undefined>(undefined);
  const [assessment, setAssessment] = useState<SelfAssessment | null>(null);
  const [results, setResults] = useState<Record<string, TestResultValue>>({});

  useEffect(() => {
    (async () => {
      setWorkplace(await getWorkplace(id));
      setAssessment(await getAssessment());
      const rs = await listTestResults(id);
      setResults(Object.fromEntries(rs.map((r) => [r.test_id, r.result])));
    })();
  }, [id]);

  if (workplace === undefined) return null;
  if (workplace === null)
    return (
      <>
        <Header back="/result" title="職場が見つかりません" />
        <main className="p-5">
          <Button asChild>
            <Link to="/result">提案の一覧へ</Link>
          </Button>
        </main>
      </>
    );

  async function record(testId: string, value: TestResultValue) {
    if (!assessment || !workplace) return;
    setResults((r) => ({ ...r, [testId]: value }));
    await upsertTestResult({ assessment_id: assessment.id, workplace_id: workplace.id, test_id: testId, result: value });
  }

  const checks = assessment ? checkConditions(workplace, assessment) : [];
  const needed = assessment ? allNeededSupports(assessment) : [];
  const answeredAll = workplace.self_tests.every((t) => results[t.id]);
  const gapTests = workplace.self_tests.filter((t) => results[t.id] && results[t.id] !== "ok");
  const gapConditions = checks.filter((c) => c.gap);

  return (
    <>
      <Header back="/result" title={workplace.name} />
      <main className="px-5 pb-12 pt-5">
        <p className="text-[15px] text-muted">{workplace.area}</p>
        <p className="mt-2">{workplace.summary}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {workplace.available_supports.map((s) => (
            <span
              key={s}
              className={cn(
                "rounded-full px-3 py-1.5 text-[15px] font-bold",
                needed.includes(s) ? "bg-brand-soft text-brand" : "bg-white text-muted border border-line",
              )}
            >
              {SUPPORT_LABELS[s].emoji} {SUPPORT_LABELS[s].label}
            </span>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">緑色は、あなたに必要そうなサポートです</p>

        {/* 1. 必要な動作 vs あなたの入力 */}
        <section className="mt-8">
          <h2 className="text-xl font-bold">この仕事で必要な動作</h2>
          <p className="mt-1 text-[15px] text-muted">会社が示している条件と、あなたの入力を並べました</p>
          <div className="mt-4 grid gap-3">
            {checks.map(({ condition, yours, gap, note }) => (
              <Card key={condition.text} className={cn("p-4", gap && "border-caution bg-caution-soft")}>
                <p className="text-sm font-bold text-muted">
                  {MOTION_LABELS[condition.motion].emoji} {MOTION_LABELS[condition.motion].label}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-3 text-[15px]">
                  <div>
                    <p className="text-xs font-bold text-muted">職場</p>
                    <p className="font-bold">{condition.text}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-muted">あなた</p>
                    <p className="font-bold">{yours}</p>
                  </div>
                </div>
                {note && (
                  <p className="mt-3 flex items-start gap-2 text-[15px] font-bold text-caution-ink">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {note}
                  </p>
                )}
              </Card>
            ))}
            {!assessment && (
              <Button asChild variant="outline">
                <Link to="/check">体のことを入力すると、比べて表示できます</Link>
              </Button>
            )}
          </div>
        </section>

        {/* 2. 過去のズレ事例 */}
        <section className="mt-8">
          <h2 className="text-xl font-bold">過去にあった「思っていたのと違った」</h2>
          <p className="mt-1 text-[15px] text-muted">この職場で働いた人の事例です</p>
          <div className="mt-4 grid gap-3">
            {workplace.mismatch_cases.map((c) => (
              <Card key={c.believed} className="p-4">
                <p className="text-xs font-bold text-muted">こう思っていた</p>
                <p className="mt-1">「{c.believed}」</p>
                <ArrowDown className="my-2 h-5 w-5 text-caution" />
                <p className="text-xs font-bold text-caution-ink">実際はこうだった</p>
                <p className="mt-1 font-bold">{c.actual}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* 3. 確認テスト */}
        <section className="mt-8">
          <h2 className="text-xl font-bold">自分で試せる確認テスト</h2>
          <p className="mt-1 text-[15px] text-muted">家で試して、結果をワンタップで記録しましょう。無理はしないでください</p>
          <div className="mt-4 grid gap-3">
            {workplace.self_tests.map((t, i) => (
              <Card key={t.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold">
                    <span className="mr-2 text-brand">Q{i + 1}</span>
                    {t.title}
                  </p>
                  <Dialog>
                    <DialogTrigger className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-brand hover:bg-brand-soft" aria-label="やり方を見る">
                      <HelpCircle className="h-5 w-5" />
                    </DialogTrigger>
                    <DialogContent>
                      <DialogTitle>{t.title}</DialogTitle>
                      <DialogDescription>{t.instruction}</DialogDescription>
                    </DialogContent>
                  </Dialog>
                </div>
                <p className="mt-1 text-[15px] text-muted">{t.instruction}</p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {RESULT_OPTIONS.map((o) => (
                    <button
                      key={o.value}
                      disabled={!assessment}
                      onClick={() => record(t.id, o.value)}
                      className={cn(
                        "min-h-12 rounded-2xl border-2 text-[15px] font-bold transition active:scale-95 disabled:opacity-40",
                        results[t.id] === o.value ? o.active : "border-line bg-white",
                      )}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* 4. まとめ */}
        {assessment && answeredAll && (
          <section className="mt-8">
            <Card className="border-brand bg-brand-soft">
              <h2 className="flex items-center gap-2 text-xl font-bold text-brand">
                <Sparkles className="h-5 w-5" /> あなたの認識と違いそうな点
              </h2>
              {gapConditions.length === 0 && gapTests.length === 0 ? (
                <p className="mt-3 flex items-start gap-2 font-bold">
                  <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-brand" />
                  大きなズレは見つかりませんでした。この職場で働く姿を、かなり具体的にイメージできています。
                </p>
              ) : (
                <>
                  <ul className="mt-3 grid gap-2">
                    {gapConditions.map((c) => (
                      <li key={c.condition.text} className="rounded-2xl bg-white p-3 text-[15px]">
                        <span className="font-bold">{MOTION_LABELS[c.condition.motion].label}</span>：{c.note}
                      </li>
                    ))}
                    {gapTests.map((t) => (
                      <li key={t.id} className="rounded-2xl bg-white p-3 text-[15px]">
                        <span className="font-bold">{t.title}</span>：
                        {results[t.id] === "ng" ? "いまはむずかしそう" : "まだはっきりしない"}
                        。どのサポートで補えるか、職場と相談しましょう
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 font-bold">ここを確かめれば、もっと安心して働けます。</p>
                </>
              )}
            </Card>
          </section>
        )}

        <div className="mt-8 grid gap-3">
          <Button asChild variant="outline" size="lg">
            <Link to="/result">ほかの職場を見る</Link>
          </Button>
        </div>
      </main>
    </>
  );
}
