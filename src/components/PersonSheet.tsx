import { useState } from "react";
import { DIRECTION_LABEL } from "../lib/constants";
import type { RadarPerson } from "../lib/types";
import { Pill } from "./ui";

const OPENNESS_LABEL: Record<RadarPerson["openness"], string> = {
  high: "話しかけ歓迎",
  medium: "様子を見つつ",
  low: "集中モード",
};
const RANGE_LABEL: Record<RadarPerson["range"], string> = {
  now: "今すぐ話せる",
  floor: "同じフロア",
  ivs: "会場内",
};

export default function PersonSheet({
  person,
  onClose,
  onAdd,
  added,
}: {
  person: RadarPerson;
  onClose: () => void;
  onAdd: (p: RadarPerson) => void;
  added: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const copyOpener = async () => {
    try {
      await navigator.clipboard.writeText(person.opener);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-ink/25 backdrop-blur-[2px]" onClick={onClose} />
      <div className="animate-fade-up relative w-full max-w-[440px] rounded-t-[28px] bg-white px-5 pb-8 pt-3 shadow-[0_-8px_40px_rgba(0,0,0,0.12)]">
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line" />

        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-ink">{person.name}</h2>
              <span className="text-xs text-ink-faint">{DIRECTION_LABEL[person.direction]}方向</span>
            </div>
            <p className="text-sm text-ink-soft">{person.affiliation}</p>
          </div>
          <span className="rounded-full bg-accent-soft px-2.5 py-1 text-[11px] font-semibold text-accent">
            {OPENNESS_LABEL[person.openness]}
          </span>
        </div>

        <p className="mt-3 text-[13px] text-ink-soft">{person.headline}</p>
        <p className="mt-1 text-[11px] text-ink-faint">距離レンジ：{RANGE_LABEL[person.range]}</p>

        <div className="mt-4 space-y-3">
          <TagRow label="ペルソナ" items={person.personas} />
          <TagRow label="スキル" items={person.skills} />
          <TagRow label="テーマ" items={person.topics} />
        </div>

        {/* 話しかける一言 */}
        <div className="mt-5 rounded-2xl border border-accent-soft bg-accent-soft/30 p-4">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-accent">話しかける一言</span>
            <button onClick={copyOpener} className="text-[11px] font-semibold text-accent hover:underline">
              {copied ? "コピーしました" : "コピー"}
            </button>
          </div>
          <p className="text-[14px] leading-relaxed text-ink">{person.opener}</p>
        </div>

        <div className="mt-4 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 rounded-full border border-line bg-white py-3 text-sm font-semibold text-ink-soft"
          >
            閉じる
          </button>
          <button
            onClick={() => onAdd(person)}
            disabled={added}
            className={[
              "flex-[1.4] rounded-full py-3 text-sm font-semibold text-white transition-colors",
              added ? "bg-ink-faint" : "bg-accent hover:bg-accent/90",
            ].join(" ")}
          >
            {added ? "追加済み" : "会った人に追加"}
          </button>
        </div>
      </div>
    </div>
  );
}

function TagRow({ label, items }: { label: string; items: string[] }) {
  if (!items.length) return null;
  return (
    <div className="flex gap-3">
      <span className="w-14 shrink-0 pt-1 text-[11px] font-semibold text-ink-faint">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {items.map((t) => (
          <Pill key={t} label={t} />
        ))}
      </div>
    </div>
  );
}
