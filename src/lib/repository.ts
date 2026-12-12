/**
 * データの保存と読み込みはすべてこのファイルを通す。
 * いまは localStorage。Supabase に移すときは、このファイルの中身だけ差し替える。
 */
import type { CaseReaction, SelfAssessment, TestResult, TrialRequest, Workplace } from "@/types";
import { SAMPLE_WORKPLACES } from "@/data/workplaces";
import { uuid } from "@/lib/utils";

const KEY_ASSESSMENT = "life-assist:assessment";
const KEY_RESULTS = "life-assist:test-results";
const KEY_REACTIONS = "life-assist:case-reactions";
const KEY_TRIALS = "life-assist:trial-requests";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
}

export async function getAssessment(): Promise<SelfAssessment | null> {
  return read<SelfAssessment | null>(KEY_ASSESSMENT, null);
}

export async function saveAssessment(
  input: Omit<SelfAssessment, "id" | "user_id" | "created_at">,
): Promise<SelfAssessment> {
  const assessment: SelfAssessment = {
    ...input,
    id: uuid(),
    user_id: null,
    created_at: new Date().toISOString(),
  };
  write(KEY_ASSESSMENT, assessment);
  // 入力し直したら、以前のテスト結果は新しい自己申告と結びつかないので消す
  write<TestResult[]>(KEY_RESULTS, []);
  write<CaseReaction[]>(KEY_REACTIONS, []);
  return assessment;
}

export async function listWorkplaces(): Promise<Workplace[]> {
  return SAMPLE_WORKPLACES;
}

export async function getWorkplace(id: string): Promise<Workplace | null> {
  return SAMPLE_WORKPLACES.find((w) => w.id === id) ?? null;
}

export async function listTestResults(workplaceId: string): Promise<TestResult[]> {
  const assessment = await getAssessment();
  if (!assessment) return [];
  return read<TestResult[]>(KEY_RESULTS, []).filter(
    (r) => r.workplace_id === workplaceId && r.assessment_id === assessment.id,
  );
}

/** 同じ assessment_id・workplace_id・test_id は1件だけ。押し直したら上書きする */
export async function upsertTestResult(
  input: Pick<TestResult, "assessment_id" | "workplace_id" | "test_id" | "result">,
): Promise<TestResult> {
  const all = read<TestResult[]>(KEY_RESULTS, []);
  const idx = all.findIndex(
    (r) =>
      r.assessment_id === input.assessment_id &&
      r.workplace_id === input.workplace_id &&
      r.test_id === input.test_id,
  );
  const record: TestResult = {
    id: idx >= 0 ? all[idx].id : uuid(),
    ...input,
    created_at: new Date().toISOString(),
  };
  if (idx >= 0) all[idx] = record;
  else all.push(record);
  write(KEY_RESULTS, all);
  return record;
}

export async function listCaseReactions(workplaceId: string): Promise<CaseReaction[]> {
  const assessment = await getAssessment();
  if (!assessment) return [];
  return read<CaseReaction[]>(KEY_REACTIONS, []).filter(
    (r) => r.workplace_id === workplaceId && r.assessment_id === assessment.id,
  );
}

/** 同じ assessment_id・workplace_id・case_id は1件だけ。押し直したら上書きする */
export async function upsertCaseReaction(
  input: Pick<CaseReaction, "assessment_id" | "workplace_id" | "case_id" | "reaction">,
): Promise<CaseReaction> {
  const all = read<CaseReaction[]>(KEY_REACTIONS, []);
  const idx = all.findIndex(
    (r) =>
      r.assessment_id === input.assessment_id &&
      r.workplace_id === input.workplace_id &&
      r.case_id === input.case_id,
  );
  const record: CaseReaction = {
    id: idx >= 0 ? all[idx].id : uuid(),
    ...input,
    created_at: new Date().toISOString(),
  };
  if (idx >= 0) all[idx] = record;
  else all.push(record);
  write(KEY_REACTIONS, all);
  return record;
}

/** 同じ assessment_id・workplace_id の申し込みは1件だけ。申し込み直したら上書きする */
export async function createTrialRequest(
  input: Pick<TrialRequest, "assessment_id" | "workplace_id" | "name" | "contact" | "preferred_time" | "message">,
): Promise<TrialRequest> {
  const all = read<TrialRequest[]>(KEY_TRIALS, []);
  const idx = all.findIndex(
    (r) => r.assessment_id === input.assessment_id && r.workplace_id === input.workplace_id,
  );
  const record: TrialRequest = {
    id: idx >= 0 ? all[idx].id : uuid(),
    user_id: null,
    ...input,
    status: "requested",
    created_at: new Date().toISOString(),
  };
  if (idx >= 0) all[idx] = record;
  else all.push(record);
  write(KEY_TRIALS, all);
  return record;
}

export async function listTrialRequests(): Promise<TrialRequest[]> {
  const assessment = await getAssessment();
  if (!assessment) return [];
  return read<TrialRequest[]>(KEY_TRIALS, []).filter((r) => r.assessment_id === assessment.id);
}
