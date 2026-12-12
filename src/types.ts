export type Motion = "stand" | "walk" | "squat" | "lift" | "stairs";

export type Support =
  | "knee_support"
  | "chair"
  | "breaks"
  | "short_shift"
  | "task_share"
  | "cart";

export type JobType = "sales" | "cooking" | "security" | "other";

/** 本人の思い（自己申告） */
export interface SelfAssessment {
  id: string;
  user_id: string | null;
  job_type: JobType;
  hard_motions: Motion[];
  believed_supports: Support[];
  stand_minutes: number;
  walk_meters: number;
  created_at: string;
}

export interface RequiredCondition {
  motion: Motion;
  text: string;
  minutes?: number;
  meters?: number;
}

export interface MismatchCase {
  believed: string;
  actual: string;
}

export interface SelfTest {
  id: string;
  title: string;
  instruction: string;
}

/** 職場（会社があらかじめ示す情報） */
export interface Workplace {
  id: string;
  name: string;
  job_type: JobType;
  area: string;
  summary: string;
  required_conditions: RequiredCondition[];
  available_supports: Support[];
  mismatch_cases: MismatchCase[];
  self_tests: SelfTest[];
}

export type TestResultValue = "ok" | "unsure" | "ng";

export interface TestResult {
  id: string;
  assessment_id: string;
  workplace_id: string;
  test_id: string;
  result: TestResultValue;
  created_at: string;
}
