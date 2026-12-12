import type { JobType, Motion, Support } from "@/types";

export const JOB_LABELS: Record<JobType, string> = {
  sales: "販売・品出し",
  cooking: "調理・キッチン",
  security: "警備・施設管理",
  other: "その他",
};

export const MOTION_LABELS: Record<Motion, { label: string; emoji: string }> = {
  stand: { label: "長く立つ", emoji: "🧍" },
  walk: { label: "歩く", emoji: "🚶" },
  squat: { label: "しゃがむ", emoji: "🧎" },
  lift: { label: "持ち上げる", emoji: "📦" },
  stairs: { label: "階段", emoji: "🪜" },
};

export const SUPPORT_LABELS: Record<Support, { label: string; emoji: string }> = {
  knee_support: { label: "膝サポーター・アシストスーツ", emoji: "🦵" },
  chair: { label: "椅子・腰かけ", emoji: "🪑" },
  breaks: { label: "こまめな休憩", emoji: "☕" },
  short_shift: { label: "短時間勤務", emoji: "⏰" },
  task_share: { label: "重い作業は分担", emoji: "🤝" },
  cart: { label: "台車・カート", emoji: "🛒" },
};

/** つらい動作から「こちらも必要かも」と考えられるサポート */
export const MOTION_TO_SUPPORTS: Record<Motion, Support[]> = {
  stand: ["chair", "breaks"],
  walk: ["cart", "breaks"],
  squat: ["knee_support", "chair"],
  lift: ["task_share", "cart"],
  stairs: ["knee_support", "task_share"],
};

export const STAND_OPTIONS = [
  { value: 15, label: "15分くらい" },
  { value: 30, label: "30分くらい" },
  { value: 60, label: "60分くらい" },
  { value: 120, label: "2時間以上" },
];

export const WALK_OPTIONS = [
  { value: 100, label: "100mくらい" },
  { value: 300, label: "300mくらい" },
  { value: 500, label: "500mくらい" },
  { value: 1000, label: "1km以上" },
];
