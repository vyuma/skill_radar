import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { PERSONAS, SKILLS, TOPICS } from "../lib/constants";
import { loadProfile, saveProfile } from "../lib/storage";
import type { Openness, Profile } from "../lib/types";
import { Chip, Segmented } from "../components/ui";

const OPENNESS_OPTS: { key: Openness; label: string; caption: string }[] = [
  { key: "high", label: "歓迎", caption: "話しかけて" },
  { key: "medium", label: "普通", caption: "様子見つつ" },
  { key: "low", label: "集中", caption: "そっと" },
];

export default function Onboarding() {
  const navigate = useNavigate();
  const existing = loadProfile();

  const [form, setForm] = useState<Profile>(
    existing ?? {
      name: "",
      affiliation: "",
      personas: [],
      skills: [],
      topics: [],
      goal: "",
      wantToMeet: "",
      openness: "high",
    },
  );

  const toggle = (key: "personas" | "skills" | "topics", value: string) =>
    setForm((f) => {
      const set = new Set(f[key]);
      set.has(value) ? set.delete(value) : set.add(value);
      return { ...f, [key]: [...set] };
    });

  const canSubmit = form.name.trim().length > 0;

  const submit = () => {
    saveProfile(form);
    navigate("/radar");
  };

  return (
    <div className="mx-auto min-h-dvh w-full max-w-[440px] px-5 pb-16 pt-8">
      <button onClick={() => navigate("/")} className="mb-4 text-[13px] font-semibold text-ink-faint">
        ← 戻る
      </button>

      <h1 className="font-display text-3xl font-bold tracking-tight text-ink">プロフィール</h1>
      <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
        あなたを会場のソナーに乗せます。正確な位置は使いません。
      </p>

      <div className="mt-8 space-y-7">
        <Field label="名前">
          <TextInput value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="Yuma" />
        </Field>

        <Field label="所属">
          <TextInput
            value={form.affiliation}
            onChange={(v) => setForm({ ...form, affiliation: v })}
            placeholder="Stealth Startup / 東京大学 など"
          />
        </Field>

        <ChipField
          label="ペルソナタグ"
          hint="あなたに近いもの"
          options={PERSONAS}
          selected={form.personas}
          onToggle={(v) => toggle("personas", v)}
        />

        <ChipField
          label="スキルタグ"
          hint="提供できるスキル"
          options={SKILLS}
          selected={form.skills}
          onToggle={(v) => toggle("skills", v)}
        />

        <ChipField
          label="話せるテーマ"
          options={TOPICS}
          selected={form.topics}
          onToggle={(v) => toggle("topics", v)}
        />

        <Field label="今日の目的">
          <TextArea
            value={form.goal}
            onChange={(v) => setForm({ ...form, goal: v })}
            placeholder="生成AIプロダクトの壁打ち相手を見つけたい"
          />
        </Field>

        <Field label="会いたい人">
          <TextInput
            value={form.wantToMeet}
            onChange={(v) => setForm({ ...form, wantToMeet: v })}
            placeholder="Seed期のVC、LLMに詳しいエンジニア"
          />
        </Field>

        <Field label="話しかけられやすさ">
          <Segmented options={OPENNESS_OPTS} value={form.openness} onChange={(v) => setForm({ ...form, openness: v })} />
        </Field>
      </div>

      <button
        onClick={submit}
        disabled={!canSubmit}
        className={[
          "mt-10 w-full rounded-full py-4 text-[15px] font-bold text-white transition-colors",
          canSubmit ? "bg-accent hover:bg-accent/90" : "bg-ink-faint/50",
        ].join(" ")}
      >
        レーダーを見る
      </button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-2 block text-[12px] font-semibold text-ink">{label}</label>
      {children}
    </div>
  );
}

function ChipField({
  label,
  hint,
  options,
  selected,
  onToggle,
}: {
  label: string;
  hint?: string;
  options: readonly string[];
  selected: string[];
  onToggle: (v: string) => void;
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline gap-2">
        <label className="text-[12px] font-semibold text-ink">{label}</label>
        {hint && <span className="text-[11px] text-ink-faint">{hint}</span>}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <Chip key={o} label={o} active={selected.includes(o)} onClick={() => onToggle(o)} />
        ))}
      </div>
    </div>
  );
}

function TextInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-2xl border border-line bg-white px-4 py-3 text-[14px] text-ink outline-none placeholder:text-ink-faint/70 focus:border-accent"
    />
  );
}

function TextArea({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={2}
      className="w-full resize-none rounded-2xl border border-line bg-white px-4 py-3 text-[14px] text-ink outline-none placeholder:text-ink-faint/70 focus:border-accent"
    />
  );
}
