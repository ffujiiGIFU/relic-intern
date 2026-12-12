import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AlertTriangle, ArrowDown, HelpCircle, Handshake, Sparkles, Wrench } from "lucide-react";
import { Header } from "@/components/Header";
import { TrialChecklist } from "@/components/TrialChecklist";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "@/components/ui/toast";
import { MOTION_LABELS, SUPPORT_LABELS } from "@/data/labels";
import {
  createTrialRequest,
  getAssessment,
  getWorkplace,
  listCaseReactions,
  listTestResults,
  listTrialRequests,
  upsertCaseReaction,
  upsertTestResult,
} from "@/lib/repository";
import { allNeededSupports, checkConditions, trialChecklist } from "@/lib/matching";
import { cn } from "@/lib/utils";
import type { CaseReactionValue, SelfAssessment, TestResultValue, Workplace } from "@/types";

const RESULT_OPTIONS: { value: TestResultValue; label: string; active: string }[] = [
  { value: "ok", label: "できた", active: "border-brand bg-brand text-white" },
  { value: "unsure", label: "わからない", active: "border-muted bg-muted text-white" },
  { value: "ng", label: "むずかしい", active: "border-caution bg-caution text-ink" },
];

export default function WorkplaceDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [workplace, setWorkplace] = useState<Workplace | null | undefined>(undefined);
  const [assessment, setAssessment] = useState<SelfAssessment | null>(null);
  const [results, setResults] = useState<Record<string, TestResultValue>>({});
  const [reactions, setReactions] = useState<Record<string, CaseReactionValue>>({});
  const [requested, setRequested] = useState(false);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    (async () => {
      setWorkplace(await getWorkplace(id));
      setAssessment(await getAssessment());
      const rs = await listTestResults(id);
      setResults(Object.fromEntries(rs.map((r) => [r.test_id, r.result])));
      const cr = await listCaseReactions(id);
      setReactions(Object.fromEntries(cr.map((r) => [r.case_id, r.reaction])));
      const trials = await listTrialRequests();
      const mine = trials.find((t) => t.workplace_id === id);
      if (mine) {
        setRequested(true);
        setName(mine.name);
        setContact(mine.contact);
        setPreferredTime(mine.preferred_time);
        setMessage(mine.message);
      }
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

  async function recordTest(testId: string, value: TestResultValue) {
    if (!assessment || !workplace) return;
    setResults((r) => ({ ...r, [testId]: value }));
    await upsertTestResult({ assessment_id: assessment.id, workplace_id: workplace.id, test_id: testId, result: value });
  }

  async function react(caseId: string, value: CaseReactionValue) {
    if (!assessment || !workplace) return;
    setReactions((r) => ({ ...r, [caseId]: value }));
    await upsertCaseReaction({ assessment_id: assessment.id, workplace_id: workplace.id, case_id: caseId, reaction: value });
  }

  async function submitTrial(e: React.FormEvent) {
    e.preventDefault();
    if (!assessment || !workplace) return;
    await createTrialRequest({
      assessment_id: assessment.id,
      workplace_id: workplace.id,
      name: name.trim(),
      contact: contact.trim(),
      preferred_time: preferredTime.trim(),
      message: message.trim(),
    });
    setOpen(false);
    toast("お試しを申し込みました");
    navigate(`/trial/${workplace.id}`);
  }

  const checks = assessment ? checkConditions(workplace, assessment) : [];
  const needed = assessment ? allNeededSupports(assessment) : [];
  const checklist = assessment ? trialChecklist(workplace, assessment, reactions, results) : null;

  return (
    <>
      <Header back="/result" title={workplace.name} />
      <main className="px-5 pb-36 pt-5">
        <p className="text-[15px] text-muted">{workplace.area}</p>
        <p className="mt-2">{workplace.summary}</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {workplace.available_supports.map((s) => (
            <span
              key={s}
              className={cn(
                "rounded-full px-3 py-1.5 text-[15px] font-bold",
                needed.includes(s) ? "bg-brand-soft text-brand" : "border border-line bg-white text-muted",
              )}
            >
              {SUPPORT_LABELS[s].emoji} {SUPPORT_LABELS[s].label}
            </span>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted">緑色は、あなたに必要そうなサポートです</p>

        {!assessment && (
          <Button asChild variant="outline" className="mt-6 w-full">
            <Link to="/check">体のことを入力すると、あなたと比べて表示できます</Link>
          </Button>
        )}

        {/* 1. 必要な動作 vs あなたの入力 */}
        {assessment && (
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
            </div>
          </section>
        )}

        {/* 2. 過去のズレ事例：先に自分の思いを選んでから、実際を開く */}
        <section className="mt-8">
          <h2 className="text-xl font-bold">過去にあった「思っていたのと違った」</h2>
          <p className="mt-1 text-[15px] text-muted">
            この職場で働いた人の事例です。あなたも同じように思っていたか、先に選んでみてください
          </p>
          <div className="mt-4 grid gap-3">
            {workplace.mismatch_cases.map((c) => {
              const r = reactions[c.id];
              return (
                <Card key={c.id} className={cn("p-4", r === "same" && "border-caution")}>
                  {r === "same" && (
                    <span className="mb-2 inline-block rounded-full bg-caution px-3 py-1 text-sm font-bold text-ink">
                      あなたも気をつけたいポイント
                    </span>
                  )}
                  <p className="text-xs font-bold text-muted">こう思っていた</p>
                  <p className="mt-1 text-[17px] font-bold">「{c.believed}」</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {(
                      [
                        { v: "same", label: "私もそう思っていた", active: "border-caution bg-caution text-ink" },
                        { v: "different", label: "私は違う", active: "border-brand bg-brand text-white" },
                      ] as const
                    ).map((o) => (
                      <button
                        key={o.v}
                        disabled={!assessment}
                        onClick={() => react(c.id, o.v)}
                        className={cn(
                          "min-h-12 rounded-2xl border-2 px-2 text-[15px] font-bold transition active:scale-95 disabled:opacity-40",
                          r === o.v ? o.active : "border-line bg-white",
                        )}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                  {r && (
                    <div className="mt-4 animate-[fadeIn_.3s_ease-out]">
                      <ArrowDown className="mb-2 h-5 w-5 text-caution" />
                      <p className="text-xs font-bold text-caution-ink">実際はこうだった</p>
                      <p className="mt-1 font-bold">{c.actual}</p>
                      <p className="mt-3 flex items-center gap-1 text-xs font-bold text-brand">
                        <Wrench className="h-4 w-4" /> こう工夫して続けられた
                      </p>
                      <p className="mt-1 font-bold text-brand">{c.how_solved}</p>
                    </div>
                  )}
                </Card>
              );
            })}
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
                    <DialogTrigger
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-brand hover:bg-brand-soft"
                      aria-label="やり方を見る"
                    >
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
                      onClick={() => recordTest(t.id, o.value)}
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

        {/* 4. お試しの内容 */}
        <section className="mt-8">
          <Card className="border-brand bg-brand-soft">
            <h2 className="flex items-center gap-2 text-xl font-bold text-brand">
              <Handshake className="h-6 w-6" /> お試しの内容
            </h2>
            <p className="mt-2 font-bold">{workplace.trial_info}</p>
            <p className="mt-2 text-[15px] text-muted">
              本当にできるかは、現場で一緒に確かめます。「むずかしい」があっても大丈夫です。
            </p>
          </Card>
        </section>

        <div className="mt-8">
          <Button asChild variant="outline" size="lg">
            <Link to="/result">ほかの職場を見る</Link>
          </Button>
        </div>
      </main>

      {/* 画面下に固定の申し込みボタン */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-base/95 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        <div className="mx-auto max-w-md md:max-w-3xl">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="lg" disabled={!assessment}>
                <Sparkles className="h-5 w-5" />
                {requested ? "申し込み内容を見直す" : "お試しで働いてみたい"}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90dvh] overflow-y-auto">
              <DialogTitle>お試しの申し込み</DialogTitle>
              <DialogDescription>{workplace.name}</DialogDescription>
              {checklist && (
                <div className="mt-4 rounded-2xl bg-base p-3">
                  <p className="mb-2 text-[15px] font-bold">お試しのときに、ここを一緒に確かめましょう</p>
                  <TrialChecklist list={checklist} compact />
                </div>
              )}
              <form onSubmit={submitTrial} className="mt-4 grid gap-4">
                <label className="grid gap-1">
                  <span className="font-bold">
                    お名前 <span className="text-sm text-caution-ink">必須</span>
                  </span>
                  <Input value={name} onChange={(e) => setName(e.target.value)} required placeholder="例：山田 花子" />
                </label>
                <label className="grid gap-1">
                  <span className="font-bold">
                    連絡先（電話かメール） <span className="text-sm text-caution-ink">必須</span>
                  </span>
                  <Input value={contact} onChange={(e) => setContact(e.target.value)} required placeholder="例：090-1234-5678" />
                </label>
                <label className="grid gap-1">
                  <span className="font-bold">都合のよい時間帯</span>
                  <Input value={preferredTime} onChange={(e) => setPreferredTime(e.target.value)} placeholder="例：平日の午前" />
                </label>
                <label className="grid gap-1">
                  <span className="font-bold">ひとこと</span>
                  <Input value={message} onChange={(e) => setMessage(e.target.value)} placeholder="例：膝が少し不安です" />
                </label>
                <Button type="submit" size="lg" disabled={!name.trim() || !contact.trim()}>
                  この内容で申し込む
                </Button>
                <p className="text-center text-sm text-muted">
                  ※プロトタイプのため、申し込みは職場には送られず、この端末に保存されます
                </p>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </>
  );
}
