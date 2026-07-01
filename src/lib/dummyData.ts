import type { Direction, Openness, Quest, RadarPerson, Range } from "./types";

// -----------------------------------------------------------------------------
// Deterministic dummy population for the radar.
//
// The venue "人勘" is faked here: each compass direction has a *dominant*
// persona (matching the spec's distribution table), but every person also
// carries secondary skills / topics so that Skill Radar and Topic filters
// surface people across the whole map — not just one wedge.
// -----------------------------------------------------------------------------

// Deterministic PRNG so the map looks identical on every load (mulberry32).
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = [
  "Kaito", "Yui", "Ren", "Sara", "Haru", "Mei", "Sota", "Aoi", "Riku", "Hana",
  "Jun", "Nao", "Taku", "Emi", "Yuma", "Rina", "Sho", "Koki", "Mio", "Daichi",
  "Akari", "Kenta", "Noa", "Rio", "Yuki", "Kana", "Tomo", "Saki", "Ryo", "Miku",
];
const AFFIL = [
  "Stealth Startup", "Univ. of Tokyo", "Keio SFC", "Seed VC", "FinTech Inc.",
  "Design Studio", "AI Lab", "Growth Co.", "Robotics Inc.", "EdTech",
  "HealthTech", "Solo Founder", "Angel", "Dev Agency", "Kyoto Univ.",
];

const DIR_DOMINANT: Record<Direction, string> = {
  N: "VC・投資家",
  NE: "AI起業家",
  E: "エンジニア",
  SE: "デザイナー",
  S: "学生起業家",
  SW: "壁打ち歓迎",
  W: "研究者",
  NW: "事業開発",
};

// Count per direction — keeps the spec's proportions (東=エンジニア最多…) but
// scaled up so the radial bar chart reads as a dense venue, not a few dots.
const DIR_COUNT: Record<Direction, number> = {
  N: 12, NE: 22, E: 34, SE: 15, S: 27, SW: 18, W: 9, NW: 13,
};

const PERSONA_SECONDARY: Record<string, string[]> = {
  "VC・投資家": ["事業開発", "壁打ち歓迎"],
  "AI起業家": ["エンジニア", "壁打ち歓迎", "事業開発"],
  "エンジニア": ["AI起業家", "デザイナー"],
  "デザイナー": ["エンジニア", "学生起業家"],
  "学生起業家": ["AI起業家", "壁打ち歓迎", "エンジニア"],
  "壁打ち歓迎": ["事業開発", "学生起業家"],
  "研究者": ["AI起業家", "エンジニア"],
  "事業開発": ["VC・投資家", "壁打ち歓迎"],
};

const PERSONA_SKILLS: Record<string, string[]> = {
  "VC・投資家": ["事業設計", "ピッチ", "資料作成", "営業"],
  "AI起業家": ["LLM", "Python", "ピッチ", "事業設計", "ユーザーインタビュー"],
  "エンジニア": ["フロントエンド", "バックエンド", "Next.js", "Firebase", "Python", "LLM"],
  "デザイナー": ["UI/UXデザイン", "フロントエンド", "資料作成", "ユーザーインタビュー"],
  "学生起業家": ["ピッチ", "資料作成", "マーケティング", "ユーザーインタビュー", "Next.js"],
  "壁打ち歓迎": ["事業設計", "ユーザーインタビュー", "マーケティング", "ピッチ"],
  "研究者": ["LLM", "Python", "事業設計"],
  "事業開発": ["営業", "事業設計", "マーケティング", "資料作成"],
};

const PERSONA_TOPICS: Record<string, string[]> = {
  "VC・投資家": ["資金調達", "SaaS", "PMF"],
  "AI起業家": ["生成AI", "SaaS", "PMF"],
  "エンジニア": ["生成AI", "SaaS", "Web3"],
  "デザイナー": ["SaaS", "コミュニティ", "教育"],
  "学生起業家": ["生成AI", "教育", "コミュニティ", "PMF"],
  "壁打ち歓迎": ["PMF", "toB営業", "コミュニティ"],
  "研究者": ["生成AI", "ヘルスケア", "ハードウェア"],
  "事業開発": ["toB営業", "SaaS", "資金調達"],
};

const HEADLINES: Record<string, string[]> = {
  "VC・投資家": ["Seed〜Preを中心に投資", "AI領域の初期投資に注力", "国内外のSaaSに投資中"],
  "AI起業家": ["生成AIでB2B業務を自動化", "LLMエージェントを開発中", "AIプロダクトを立ち上げ中"],
  "エンジニア": ["フルスタックで開発中", "Next.js / Firebase が得意", "基盤とLLM周りを担当"],
  "デザイナー": ["0→1のUI/UXが専門", "プロダクトデザイン全般", "ブランドとUIを設計"],
  "学生起業家": ["大学発スタートアップを準備中", "教育×AIで起業準備中", "初プロダクトを開発中"],
  "壁打ち歓迎": ["アイデアの壁打ち歓迎", "事業の相談に乗ります", "仮説の検証を一緒に"],
  "研究者": ["自然言語処理を研究", "マルチモーダルLLMを研究", "HCIとAIの境界を研究"],
  "事業開発": ["toB営業とアライアンス", "新規事業の立ち上げ担当", "パートナー開拓中"],
};

// Opener templates keyed by dominant persona — the "話しかける一言".
function makeOpener(persona: string, topic: string): string {
  switch (persona) {
    case "VC・投資家":
      return `${topic}領域でプロダクトを作っています。市場の見方について30秒だけ壁打ちしてもらえませんか？`;
    case "AI起業家":
      return `同じく${topic}をやっていて、どうLLMを実装しているか少しだけ聞かせてもらえますか？`;
    case "エンジニア":
      return `${topic}のプロダクトを作っていて、技術構成について少し相談させてもらえませんか？`;
    case "デザイナー":
      return `プロダクトのUIを詰めている最中で、${topic}まわりの体験設計について意見をもらえませんか？`;
    case "学生起業家":
      return `同じ時期に${topic}で動いていて、今どんな仮説で進めているか交換しませんか？`;
    case "壁打ち歓迎":
      return `${topic}の仮説を検証中です。反論でいいので30秒だけ壁打ちしてもらえませんか？`;
    case "研究者":
      return `${topic}の実応用を考えていて、最近の研究の勘所を少しだけ伺えませんか？`;
    default:
      return `${topic}まわりで一緒に動ける可能性があるか、少し話せませんか？`;
  }
}

const OPENNESS_BY_INDEX = (r: number): Openness => (r < 0.6 ? "high" : r < 0.86 ? "medium" : "low");
const RANGE_BY_INDEX = (r: number): Range => (r < 0.34 ? "now" : r < 0.7 ? "floor" : "ivs");

function pick<T>(arr: T[], rand: () => number, n: number): T[] {
  const copy = [...arr];
  const out: T[] = [];
  for (let i = 0; i < n && copy.length; i++) {
    out.push(copy.splice(Math.floor(rand() * copy.length), 1)[0]);
  }
  return out;
}

function build(): RadarPerson[] {
  const rand = rng(20260702);
  const people: RadarPerson[] = [];
  let id = 0;

  (Object.keys(DIR_COUNT) as Direction[]).forEach((dir) => {
    const count = DIR_COUNT[dir];
    const dominant = DIR_DOMINANT[dir];

    for (let i = 0; i < count; i++) {
      // Most people in a wedge carry the dominant persona; a few carry a neighbor.
      const isDominant = rand() > 0.25;
      const persona = isDominant
        ? dominant
        : pick(PERSONA_SECONDARY[dominant], rand, 1)[0] ?? dominant;

      const personas = Array.from(
        new Set([persona, ...pick(PERSONA_SECONDARY[persona] ?? [], rand, rand() > 0.5 ? 1 : 0)]),
      );
      const skills = pick(PERSONA_SKILLS[persona] ?? [], rand, 2 + Math.floor(rand() * 2));
      const topics = pick(PERSONA_TOPICS[persona] ?? [], rand, 1 + Math.floor(rand() * 2));
      const primaryTopic = topics[0] ?? "生成AI";
      const headline = pick(HEADLINES[persona] ?? ["IVSに参加中"], rand, 1)[0];

      people.push({
        id: `p${id++}`,
        name: FIRST[Math.floor(rand() * FIRST.length)],
        affiliation: AFFIL[Math.floor(rand() * AFFIL.length)],
        direction: dir,
        spread: rand(),
        range: RANGE_BY_INDEX(rand()),
        personas,
        skills,
        topics,
        openness: OPENNESS_BY_INDEX(rand()),
        headline,
        opener: makeOpener(persona, primaryTopic),
      });
    }
  });

  return people;
}

export const PEOPLE: RadarPerson[] = build();

export const QUESTS: Quest[] = [
  {
    id: "q1",
    title: "初対面の人に30秒ピッチした",
    description: "はじめて会う人に、自分のやっていることを30秒で話してみる。",
    points: 10,
  },
  {
    id: "q2",
    title: "自分の仮説に反論をもらった",
    description: "賛同ではなく、あえて反論・懸念を引き出す。",
    points: 15,
  },
  {
    id: "q3",
    title: "チームに足りないスキルを持つ人に相談した",
    description: "今のチームに欠けている力を持つ人を見つけて相談する。",
    points: 15,
  },
  {
    id: "q4",
    title: "自分と違う業界の人から課題を聞いた",
    description: "自分の専門外の人が抱えるリアルな課題を聞く。",
    points: 10,
  },
  {
    id: "q5",
    title: "昨日会った人と再会した",
    description: "一度会った人ともう一度話し、関係を一歩進める。",
    points: 20,
  },
  {
    id: "q6",
    title: "その場で次のアクションを約束した",
    description: "「今度」ではなく、具体的な次の一歩をその場で決める。",
    points: 20,
  },
];
