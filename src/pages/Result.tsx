import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, MapPin, Pencil } from "lucide-react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { JOB_LABELS, SUPPORT_LABELS } from "@/data/labels";
import { getAssessment, listTrialRequests, listWorkplaces } from "@/lib/repository";
import { allNeededSupports, matchCount, suggestSupports } from "@/lib/matching";
import type { SelfAssessment, Support, Workplace } from "@/types";

function SupportChip({ s, extra }: { s: Support; extra?: boolean }) {
  return (
    <span
      className={
        extra
          ? "inline-flex items-center gap-1 rounded-full border-2 border-dashed border-caution bg-caution-soft px-3 py-1.5 text-[15px] font-bold text-caution-ink"
          : "inline-flex items-center gap-1 rounded-full bg-brand-soft px-3 py-1.5 text-[15px] font-bold text-brand"
      }
    >
      <span>{SUPPORT_LABELS[s].emoji}</span>
      {SUPPORT_LABELS[s].label}
    </span>
  );
}

export default function Result() {
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState<SelfAssessment | null>(null);
  const [workplaces, setWorkplaces] = useState<Workplace[]>([]);
  const [requestedIds, setRequestedIds] = useState<string[]>([]);

  useEffect(() => {
    (async () => {
      const a = await getAssessment();
      if (!a) {
        navigate("/check", { replace: true });
        return;
      }
      setAssessment(a);
      setWorkplaces(await listWorkplaces());
      setRequestedIds((await listTrialRequests()).map((t) => t.workplace_id));
    })();
  }, [navigate]);

  if (!assessment) return null;

  const { believed, extra } = suggestSupports(assessment);
  const needed = allNeededSupports(assessment);
  const ranked = workplaces
    .map((w) => ({ w, m: matchCount(w, needed), sameJob: w.job_type === assessment.job_type }))
    .sort((a, b) => b.m.hit - a.m.hit || Number(b.sameJob) - Number(a.sameJob));

  return (
    <>
      <Header back="/" title="あなたへの提案" />
      <main className="px-5 pb-12 pt-5">
        <section>
          <h2 className="text-xl font-bold">あなたに必要そうなサポート</h2>
          <p className="mt-1 text-[15px] text-muted">あなたが選んだもの</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {believed.map((s) => (
              <SupportChip key={s} s={s} />
            ))}
          </div>
          {extra.length > 0 && (
            <>
              <p className="mt-4 text-[15px] font-bold text-caution-ink">こちらも必要かも</p>
              <p className="text-[15px] text-muted">つらいと答えた動作から考えると、あると安心なサポートです</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {extra.map((s) => (
                  <SupportChip key={s} s={s} extra />
                ))}
              </div>
            </>
          )}
          <Button asChild variant="ghost" size="sm" className="mt-3 -ml-3">
            <Link to="/check">
              <Pencil className="h-4 w-4" /> 入力をやり直す
            </Link>
          </Button>
        </section>

        <section className="mt-6">
          <h2 className="text-xl font-bold">このサポートを用意できる職場</h2>
          <p className="mt-1 text-[15px] text-muted">対応しているサポートが多い順です</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {ranked.map(({ w, m, sameJob }) => (
              <Link key={w.id} to={`/workplaces/${w.id}`} className="block">
                <Card className="h-full transition hover:border-brand active:scale-[0.99]">
                  <div className="flex flex-wrap gap-2">
                    {requestedIds.includes(w.id) && (
                      <span className="rounded-full bg-caution px-3 py-1 text-sm font-bold text-ink">申し込み済み</span>
                    )}
                    {m.hit >= Math.ceil(m.total / 2) && (
                      <span className="rounded-full bg-brand px-3 py-1 text-sm font-bold text-white">ここなら可能かも</span>
                    )}
                    {sameJob && (
                      <span className="rounded-full bg-base px-3 py-1 text-sm font-bold text-muted">経験を活かせる</span>
                    )}
                  </div>
                  <CardTitle className="mt-3">{w.name}</CardTitle>
                  <p className="mt-1 text-[15px] text-muted">
                    {JOB_LABELS[w.job_type]}
                    <span className="mx-1">・</span>
                    <MapPin className="-mt-0.5 inline h-4 w-4" /> {w.area}
                  </p>
                  <p className="mt-3 text-[15px]">{w.summary}</p>
                  <div className="mt-4 flex items-center justify-between rounded-2xl bg-brand-soft px-4 py-3">
                    <span className="font-bold text-brand">
                      あなたのサポート {m.hit}/{m.total} に対応
                    </span>
                    <ChevronRight className="h-5 w-5 text-brand" />
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
