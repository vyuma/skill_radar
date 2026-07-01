import { useState } from "react";
import { Shell } from "../components/ui";
import { QUESTS } from "../lib/dummyData";
import { loadCompletedQuests, saveCompletedQuests } from "../lib/storage";

export default function Quests() {
  const [done, setDone] = useState<Set<string>>(() => new Set(loadCompletedQuests()));

  const toggle = (id: string) =>
    setDone((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      saveCompletedQuests([...next]);
      return next;
    });

  const total = QUESTS.length;
  const completed = QUESTS.filter((q) => done.has(q.id)).length;
  const pct = Math.round((completed / total) * 100);
  const points = QUESTS.filter((q) => done.has(q.id)).reduce((s, q) => s + q.points, 0);

  return (
    <Shell>
      <h1 className="font-display text-2xl font-bold tracking-tight text-ink">ENCOUNTER QUEST</h1>
      <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
        出会いを「誰と話したか」ではなく「何が進んだか」で記録します。
      </p>

      {/* progress */}
      <div className="mt-5 rounded-[24px] border border-line bg-white p-5">
        <div className="flex items-end justify-between">
          <div>
            <span className="font-display text-4xl font-bold text-ink">{pct}%</span>
            <span className="ml-2 text-[12px] text-ink-soft">
              {completed}/{total} 達成
            </span>
          </div>
          <span className="rounded-full bg-accent-soft px-3 py-1 text-[12px] font-bold text-accent">
            {points} pt
          </span>
        </div>
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-line">
          <div
            className="h-full rounded-full bg-accent transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* quest list */}
      <div className="mt-6 space-y-2.5">
        {QUESTS.map((q) => {
          const checked = done.has(q.id);
          return (
            <button
              key={q.id}
              onClick={() => toggle(q.id)}
              className={[
                "flex w-full items-start gap-3 rounded-2xl border p-4 text-left transition-colors",
                checked ? "border-accent bg-accent-soft/30" : "border-line bg-white hover:border-accent/40",
              ].join(" ")}
            >
              <span
                className={[
                  "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                  checked ? "border-accent bg-accent text-white" : "border-line text-transparent",
                ].join(" ")}
              >
                <CheckIcon />
              </span>
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className={["text-[14px] font-semibold", checked ? "text-ink" : "text-ink"].join(" ")}>
                    {q.title}
                  </span>
                  <span className="shrink-0 text-[11px] font-semibold text-ink-faint">+{q.points}</span>
                </div>
                <p className="mt-0.5 text-[12px] leading-relaxed text-ink-soft">{q.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </Shell>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
      <path d="M5 12l4 4 10-10" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
