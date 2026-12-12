import type { CaseReactionValue, RequiredCondition, SelfAssessment, Support, TestResultValue, Workplace } from "@/types";
import { MOTION_TO_SUPPORTS } from "@/data/labels";

/** 本人が選んだサポートと、つらい動作から考えられる追加のサポート */
export function suggestSupports(a: SelfAssessment): { believed: Support[]; extra: Support[] } {
  const extra = new Set<Support>();
  a.hard_motions.forEach((m) => MOTION_TO_SUPPORTS[m].forEach((s) => extra.add(s)));
  a.believed_supports.forEach((s) => extra.delete(s));
  return { believed: a.believed_supports, extra: [...extra] };
}

export function allNeededSupports(a: SelfAssessment): Support[] {
  const { believed, extra } = suggestSupports(a);
  return [...believed, ...extra];
}

export function matchCount(w: Workplace, needed: Support[]) {
  const hit = needed.filter((s) => w.available_supports.includes(s));
  return { hit: hit.length, total: needed.length };
}

export type ConditionCheck = {
  condition: RequiredCondition;
  yours: string;
  gap: boolean;
  note?: string;
};

/** 職場の条件と本人の入力を並べ、届いていない所を見つける */
export function checkConditions(w: Workplace, a: SelfAssessment): ConditionCheck[] {
  return w.required_conditions.map((c) => {
    if (c.minutes !== undefined) {
      const gap = a.stand_minutes < c.minutes;
      return {
        condition: c,
        yours: `${a.stand_minutes >= 120 ? "2時間以上" : `${a.stand_minutes}分`}くらい立てる`,
        gap,
        note: gap ? `あと${c.minutes - a.stand_minutes}分。休憩や椅子で補えるか確かめよう` : undefined,
      };
    }
    if (c.meters !== undefined) {
      const gap = a.walk_meters < c.meters;
      return {
        condition: c,
        yours: `${a.walk_meters >= 1000 ? "1km以上" : `${a.walk_meters}m`}くらい歩ける`,
        gap,
        note: gap ? "カートや分担で補えるか確かめよう" : undefined,
      };
    }
    const hard = a.hard_motions.includes(c.motion);
    return {
      condition: c,
      yours: hard ? "つらいと感じている動作" : "つらいとは感じていない",
      gap: hard,
      note: hard ? "どのサポートで補えるか、確認テストで試そう" : undefined,
    };
  });
}

/** お試しの当日に確かめること：「私もそう思っていた」事例、むずかしい・わからないのテスト、届いていない条件 */
export function trialChecklist(
  w: Workplace,
  a: SelfAssessment,
  reactions: Record<string, CaseReactionValue>,
  results: Record<string, TestResultValue>,
) {
  return {
    cases: w.mismatch_cases.filter((c) => reactions[c.id] === "same"),
    tests: w.self_tests.filter((t) => results[t.id] === "ng" || results[t.id] === "unsure"),
    conditions: checkConditions(w, a).filter((c) => c.gap),
  };
}
