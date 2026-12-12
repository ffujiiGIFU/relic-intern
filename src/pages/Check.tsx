import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { OptionButton } from "@/components/OptionButton";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { JOB_LABELS, MOTION_LABELS, STAND_OPTIONS, SUPPORT_LABELS, WALK_OPTIONS } from "@/data/labels";
import { getAssessment, saveAssessment } from "@/lib/repository";
import type { JobType, Motion, Support } from "@/types";

const TOTAL = 4;

function toggle<T>(list: T[], v: T): T[] {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

export default function Check() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [job, setJob] = useState<JobType | null>(null);
  const [motions, setMotions] = useState<Motion[]>([]);
  const [standMin, setStandMin] = useState<number | null>(null);
  const [walkM, setWalkM] = useState<number | null>(null);
  const [supports, setSupports] = useState<Support[]>([]);

  // 前回の入力があれば初期値にする
  useEffect(() => {
    getAssessment().then((a) => {
      if (!a) return;
      setJob(a.job_type);
      setMotions(a.hard_motions);
      setStandMin(a.stand_minutes);
      setWalkM(a.walk_meters);
      setSupports(a.believed_supports);
    });
  }, []);

  const canNext =
    (step === 1 && job !== null) ||
    (step === 2 && motions.length > 0) ||
    (step === 3 && standMin !== null && walkM !== null) ||
    (step === 4 && supports.length > 0);

  async function next() {
    if (step < TOTAL) {
      setStep(step + 1);
      window.scrollTo(0, 0);
      return;
    }
    await saveAssessment({
      job_type: job!,
      hard_motions: motions,
      believed_supports: supports,
      stand_minutes: standMin!,
      walk_meters: walkM!,
    });
    toast("入力ありがとうございます。結果を出しました");
    navigate("/result");
  }

  return (
    <>
      <Header back={step === 1 ? "/" : undefined} title="いまの体のこと" />
      <main className="px-5 pb-36 pt-5">
        <div className="flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-line">
            <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${(step / TOTAL) * 100}%` }} />
          </div>
          <span className="text-sm font-bold text-muted">
            {step} / {TOTAL}
          </span>
        </div>

        {step === 1 && (
          <section className="mt-6">
            <h2 className="text-2xl font-bold">いまの仕事、または前の仕事は？</h2>
            <div className="mt-5 grid gap-3">
              {(Object.keys(JOB_LABELS) as JobType[]).map((j) => (
                <OptionButton key={j} label={JOB_LABELS[j]} selected={job === j} onClick={() => setJob(j)} />
              ))}
            </div>
          </section>
        )}

        {step === 2 && (
          <section className="mt-6">
            <h2 className="text-2xl font-bold">つらいと感じる動作は？</h2>
            <p className="mt-2 text-muted">当てはまるものをすべて選んでください</p>
            <div className="mt-5 grid gap-3">
              {(Object.keys(MOTION_LABELS) as Motion[]).map((m) => (
                <OptionButton
                  key={m}
                  emoji={MOTION_LABELS[m].emoji}
                  label={MOTION_LABELS[m].label}
                  selected={motions.includes(m)}
                  onClick={() => setMotions(toggle(motions, m))}
                />
              ))}
            </div>
          </section>
        )}

        {step === 3 && (
          <section className="mt-6">
            <h2 className="text-2xl font-bold">どれくらいなら大丈夫？</h2>
            <p className="mt-2 text-muted">だいたいの目安で大丈夫です</p>
            <h3 className="mt-6 font-bold">🧍 続けて立っていられる時間</h3>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {STAND_OPTIONS.map((o) => (
                <OptionButton key={o.value} label={o.label} selected={standMin === o.value} onClick={() => setStandMin(o.value)} />
              ))}
            </div>
            <h3 className="mt-6 font-bold">🚶 続けて歩ける距離</h3>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {WALK_OPTIONS.map((o) => (
                <OptionButton key={o.value} label={o.label} selected={walkM === o.value} onClick={() => setWalkM(o.value)} />
              ))}
            </div>
          </section>
        )}

        {step === 4 && (
          <section className="mt-6">
            <h2 className="text-2xl font-bold">「これがあれば働ける」と思うサポートは？</h2>
            <p className="mt-2 text-muted">あなたの思うままに、すべて選んでください</p>
            <div className="mt-5 grid gap-3">
              {(Object.keys(SUPPORT_LABELS) as Support[]).map((s) => (
                <OptionButton
                  key={s}
                  emoji={SUPPORT_LABELS[s].emoji}
                  label={SUPPORT_LABELS[s].label}
                  selected={supports.includes(s)}
                  onClick={() => setSupports(toggle(supports, s))}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-base/95 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        <div className="mx-auto flex max-w-md gap-3 md:max-w-3xl">
          {step > 1 && (
            <Button variant="outline" onClick={() => setStep(step - 1)} className="w-28">
              戻る
            </Button>
          )}
          <Button className="flex-1" disabled={!canNext} onClick={next}>
            {step < TOTAL ? "次へ" : "結果を見る"}
          </Button>
        </div>
      </div>
    </>
  );
}
