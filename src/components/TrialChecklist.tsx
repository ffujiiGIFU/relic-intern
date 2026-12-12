import { Lightbulb, ClipboardCheck, AlertTriangle } from "lucide-react";
import { MOTION_LABELS } from "@/data/labels";
import type { trialChecklist } from "@/lib/matching";

type Props = { list: ReturnType<typeof trialChecklist>; compact?: boolean };

export function TrialChecklist({ list, compact }: Props) {
  const { cases, tests, conditions } = list;
  if (cases.length + tests.length + conditions.length === 0) {
    return <p className="text-[15px] text-muted">いまのところ、特に気になる点はありません。当日は気軽に試してみましょう。</p>;
  }
  return (
    <ul className="grid gap-2">
      {cases.map((c) => (
        <li key={c.id} className="flex gap-2 rounded-2xl bg-caution-soft p-3 text-[15px]">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-caution-ink" />
          <span>
            <span className="font-bold">この思い込み、当日に一緒に確かめましょう</span>
            {!compact && <br />}
            {compact ? "：" : ""}「{c.believed}」
          </span>
        </li>
      ))}
      {tests.map((t) => (
        <li key={t.id} className="flex gap-2 rounded-2xl bg-white p-3 text-[15px]">
          <ClipboardCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
          <span>
            <span className="font-bold">{t.title}</span>：どのサポートで補えるか試しましょう
          </span>
        </li>
      ))}
      {conditions.map((c) => (
        <li key={c.condition.text} className="flex gap-2 rounded-2xl bg-white p-3 text-[15px]">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-caution-ink" />
          <span>
            <span className="font-bold">{MOTION_LABELS[c.condition.motion].label}</span>：{c.note}
          </span>
        </li>
      ))}
    </ul>
  );
}
