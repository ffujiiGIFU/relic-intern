import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { Header } from "@/components/Header";
import { TrialChecklist } from "@/components/TrialChecklist";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getAssessment, getWorkplace, listCaseReactions, listTestResults, listTrialRequests } from "@/lib/repository";
import { trialChecklist } from "@/lib/matching";
import type { TrialRequest, Workplace } from "@/types";

export default function Trial() {
  const { workplaceId = "" } = useParams();
  const [workplace, setWorkplace] = useState<Workplace | null>(null);
  const [request, setRequest] = useState<TrialRequest | null>(null);
  const [checklist, setChecklist] = useState<ReturnType<typeof trialChecklist> | null>(null);

  useEffect(() => {
    (async () => {
      const w = await getWorkplace(workplaceId);
      const a = await getAssessment();
      setWorkplace(w);
      setRequest((await listTrialRequests()).find((t) => t.workplace_id === workplaceId) ?? null);
      if (w && a) {
        const results = Object.fromEntries((await listTestResults(w.id)).map((r) => [r.test_id, r.result]));
        const reactions = Object.fromEntries((await listCaseReactions(w.id)).map((r) => [r.case_id, r.reaction]));
        setChecklist(trialChecklist(w, a, reactions, results));
      }
    })();
  }, [workplaceId]);

  if (!workplace) return null;

  return (
    <>
      <Header back={`/workplaces/${workplace.id}`} title="申し込み完了" />
      <main className="px-5 pb-12 pt-8">
        <div className="text-center">
          <CheckCircle2 className="mx-auto h-16 w-16 text-brand" />
          <h2 className="mt-4 text-2xl font-bold">申し込みました</h2>
          <p className="mt-2 text-muted">
            {workplace.name}からの連絡を待ちましょう。
          </p>
        </div>

        <Card className="mt-8">
          <p className="text-sm font-bold text-muted">お試しの内容</p>
          <p className="mt-1 font-bold">{workplace.trial_info}</p>
          {request && (
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[15px]">
              <dt className="text-muted">お名前</dt>
              <dd className="font-bold">{request.name}</dd>
              <dt className="text-muted">連絡先</dt>
              <dd className="font-bold">{request.contact}</dd>
              {request.preferred_time && (
                <>
                  <dt className="text-muted">時間帯</dt>
                  <dd className="font-bold">{request.preferred_time}</dd>
                </>
              )}
            </dl>
          )}
        </Card>

        {checklist && (
          <section className="mt-8">
            <h3 className="text-xl font-bold">お試しの当日に確かめること</h3>
            <p className="mt-1 text-[15px] text-muted">現場の方と一緒に確かめれば、もっと安心して働けます</p>
            <div className="mt-4">
              <TrialChecklist list={checklist} />
            </div>
          </section>
        )}

        <div className="mt-10 grid gap-3">
          <Button asChild size="lg" variant="outline">
            <Link to="/result">ほかの職場も見る</Link>
          </Button>
        </div>
      </main>
    </>
  );
}
