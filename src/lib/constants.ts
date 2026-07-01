import type { Direction, Range } from "./types";

// Taxonomy from the product spec.
export const PERSONAS = [
  "AI起業家",
  "VC・投資家",
  "エンジニア",
  "デザイナー",
  "学生起業家",
  "壁打ち歓迎",
  "研究者",
  "事業開発",
] as const;

export const SKILLS = [
  "UI/UXデザイン",
  "フロントエンド",
  "バックエンド",
  "LLM",
  "Python",
  "Next.js",
  "Firebase",
  "ピッチ",
  "事業設計",
  "資料作成",
  "営業",
  "ユーザーインタビュー",
  "マーケティング",
] as const;

export const TOPICS = [
  "生成AI",
  "SaaS",
  "資金調達",
  "PMF",
  "toB営業",
  "コミュニティ",
  "ハードウェア",
  "教育",
  "ヘルスケア",
  "Web3",
] as const;

export const RANGES: { key: Range; label: string; caption: string }[] = [
  { key: "now", label: "Now", caption: "今すぐ話せる" },
  { key: "floor", label: "Floor", caption: "同じフロア" },
  { key: "ivs", label: "IVS", caption: "イベント全体" },
];

// Compass geometry. Angle in degrees, 0 = up (North), clockwise.
export const DIRECTIONS: { key: Direction; label: string; angle: number }[] = [
  { key: "N", label: "北", angle: 0 },
  { key: "NE", label: "北東", angle: 45 },
  { key: "E", label: "東", angle: 90 },
  { key: "SE", label: "南東", angle: 135 },
  { key: "S", label: "南", angle: 180 },
  { key: "SW", label: "南西", angle: 225 },
  { key: "W", label: "西", angle: 270 },
  { key: "NW", label: "北西", angle: 315 },
];

// Category colors for the radial stacked-bar radar (like City Sonar's legend).
// Bars are always colored by persona so the legend stays stable across modes.
export const PERSONA_COLOR: Record<string, string> = {
  "AI起業家": "#ff6a2c",
  "エンジニア": "#2bb3a3",
  "デザイナー": "#8b7bd8",
  "VC・投資家": "#f2a63d",
  "学生起業家": "#4a9fd4",
  "壁打ち歓迎": "#e0698f",
  "研究者": "#7c8590",
  "事業開発": "#57b26b",
};

export const DIRECTION_LABEL: Record<Direction, string> = {
  N: "北",
  NE: "北東",
  E: "東",
  SE: "南東",
  S: "南",
  SW: "南西",
  W: "西",
  NW: "北西",
};
