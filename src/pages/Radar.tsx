import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import RadarChart from "../components/RadarChart";
import PersonSheet from "../components/PersonSheet";
import { Chip, Segmented, Shell } from "../components/ui";
import { DIRECTION_LABEL, PERSONA_COLOR, PERSONAS, RANGES, SKILLS } from "../lib/constants";
import { PEOPLE } from "../lib/dummyData";
import { computeStats } from "../lib/radar";
import { loadEncounters, loadProfile, saveEncounters } from "../lib/storage";
import type { Encounter, RadarPerson, Range } from "../lib/types";

type Mode = "persona" | "skill";

const RANGE_ORDER: Record<Range, number> = { now: 0, floor: 1, ivs: 2 };
const OPENNESS_ORDER = { high: 0, medium: 1, low: 2 } as const;

export default function Radar() {
  const navigate = useNavigate();
  const profile = loadProfile();

  const [mode, setMode] = useState<Mode>("persona");
  const [range, setRange] = useState<Range>("floor");
  const [tags, setTags] = useState<string[]>([]);
  const [visible, setVisible] = useState(20);
  const [selected, setSelected] = useState<RadarPerson | null>(null);
  const [addedIds, setAddedIds] = useState<Set<string>>(
    () => new Set(loadEncounters().map((e) => e.name + e.affiliation)),
  );

  const tagOptions = mode === "persona" ? PERSONAS : SKILLS;

  const toggleTag = (t: string) => {
    setVisible(20);
    setTags((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    setTags([]);
    setVisible(20);
  };

  // Cumulative range: "now" ⊂ "floor" ⊂ "ivs".
  const filtered = useMemo(() => {
    const field: keyof RadarPerson = mode === "persona" ? "personas" : "skills";
    return PEOPLE.filter((p) => {
      if (RANGE_ORDER[p.range] > RANGE_ORDER[range]) return false;
      if (tags.length && !tags.some((t) => (p[field] as string[]).includes(t))) return false;
      return true;
    });
  }, [mode, range, tags]);

  const hot = useMemo(() => computeStats(filtered).hottest, [filtered]);

  const sorted = useMemo(
    () =>
      [...filtered].sort(
        (a, b) =>
          OPENNESS_ORDER[a.openness] - OPENNESS_ORDER[b.openness] ||
          RANGE_ORDER[a.range] - RANGE_ORDER[b.range],
      ),
    [filtered],
  );

  const addEncounter = (p: RadarPerson) => {
    const key = p.name + p.affiliation;
    if (addedIds.has(key)) return;
    const enc: Encounter = {
      id: `e${Date.now()}`,
      name: p.name,
      affiliation: p.affiliation,
      topic: p.topics[0] ?? "",
      note: "",
      nextAction: "",
      wantAgain: false,
      createdAt: Date.now(),
    };
    saveEncounters([enc, ...loadEncounters()]);
    setAddedIds((s) => new Set(s).add(key));
  };

  return (
    <Shell>
      {/* header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">
            {mode === "persona" ? "PERSONA SONAR" : "SKILL RADAR"}
          </h1>
          <p className="text-[12px] text-ink-soft">
            {profile ? `${profile.name} を中心に` : "会場を中心に"} 360°の人勘
          </p>
        </div>
        <button
          onClick={() => navigate("/onboarding")}
          className="rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-semibold text-ink-soft"
        >
          {profile ? "編集" : "登録"}
        </button>
      </div>

      {/* mode toggle */}
      <div className="mt-4">
        <Segmented
          options={[
            { key: "persona", label: "Persona Sonar" },
            { key: "skill", label: "Skill Radar" },
          ]}
          value={mode}
          onChange={(m) => switchMode(m as Mode)}
        />
      </div>

      {/* radar */}
      <div className="mt-5 rounded-[28px] border border-line bg-white px-3 pb-4 pt-4">
        {hot && (
          <div className="mx-1 mb-1 flex items-center gap-2 rounded-2xl bg-paper px-3 py-2">
            <span className="text-base leading-none">🔥</span>
            <p className="text-[12px] leading-tight text-ink">
              いま<span className="font-bold">{DIRECTION_LABEL[hot.direction]}</span>がアツい —{" "}
              <span className="font-semibold" style={{ color: PERSONA_COLOR[hot.dominant] }}>
                {hot.dominant}
              </span>
              が最多（{hot.count}人）
            </p>
          </div>
        )}
        <RadarChart people={filtered} selectedId={selected?.id ?? null} onSelect={setSelected} />
        <p className="mt-1 text-center text-[10px] text-ink-faint">
          中心＝あなた ／ バーの長さ＝その方向の人数
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1.5 px-2">
          {PERSONAS.map((p) => (
            <span key={p} className="flex items-center gap-1.5 text-[10px] text-ink-soft">
              <span className="inline-block h-2.5 w-2.5 rounded-[3px]" style={{ backgroundColor: PERSONA_COLOR[p] }} />
              {p}
            </span>
          ))}
        </div>
      </div>

      {/* range */}
      <div className="mt-4">
        <Segmented options={RANGES} value={range} onChange={(r) => { setRange(r); setVisible(20); }} />
      </div>

      {/* tag filter */}
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[12px] font-semibold text-ink">
            {mode === "persona" ? "ペルソナで絞る" : "スキルで絞る"}
          </span>
          {tags.length > 0 && (
            <button onClick={() => { setTags([]); setVisible(20); }} className="text-[11px] font-semibold text-accent">
              クリア
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {tagOptions.map((t) => (
            <Chip key={t} label={t} size="sm" active={tags.includes(t)} onClick={() => toggleTag(t)} />
          ))}
        </div>
      </div>

      {/* candidate list */}
      <div className="mt-6">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-[13px] font-bold text-ink">話せそうな人</h2>
          <span className="text-[11px] text-ink-faint">{sorted.length}人</span>
        </div>
        <div className="space-y-2.5">
          {sorted.slice(0, visible).map((p) => (
            <CandidateCard key={p.id} person={p} onClick={() => setSelected(p)} />
          ))}
          {sorted.length === 0 && (
            <p className="rounded-2xl border border-dashed border-line py-8 text-center text-[13px] text-ink-faint">
              条件に合う人がいません。絞り込みを緩めてみてください。
            </p>
          )}
          {sorted.length > visible && (
            <button
              onClick={() => setVisible((v) => v + 20)}
              className="w-full rounded-2xl border border-line bg-white py-3 text-[13px] font-semibold text-ink-soft hover:border-accent/40"
            >
              さらに表示（残り{sorted.length - visible}人）
            </button>
          )}
        </div>
      </div>

      {selected && (
        <PersonSheet
          person={selected}
          onClose={() => setSelected(null)}
          onAdd={addEncounter}
          added={addedIds.has(selected.name + selected.affiliation)}
        />
      )}
    </Shell>
  );
}

const OPENNESS_LABEL = { high: "歓迎", medium: "様子見", low: "集中" } as const;

function CandidateCard({ person, onClick }: { person: RadarPerson; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white p-3 text-left transition-colors hover:border-accent/40"
    >
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-bold text-white"
        style={{ backgroundColor: PERSONA_COLOR[person.personas[0]] ?? "var(--color-accent)" }}
      >
        {person.name.slice(0, 1)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-[14px] font-semibold text-ink">{person.name}</span>
          <span className="shrink-0 text-[10px] text-ink-faint">
            {DIRECTION_LABEL[person.direction]}・{OPENNESS_LABEL[person.openness]}
          </span>
        </div>
        <p className="truncate text-[11px] text-ink-soft">{person.affiliation}｜{person.headline}</p>
      </div>
      <span className="shrink-0 text-ink-faint">›</span>
    </button>
  );
}
