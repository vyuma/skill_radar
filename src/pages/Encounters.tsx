import { useState } from "react";
import { Shell } from "../components/ui";
import { loadEncounters, saveEncounters } from "../lib/storage";
import type { Encounter } from "../lib/types";

export default function Encounters() {
  const [list, setList] = useState<Encounter[]>(() => loadEncounters());
  const [openId, setOpenId] = useState<string | null>(null);

  const persist = (next: Encounter[]) => {
    setList(next);
    saveEncounters(next);
  };

  const update = (id: string, patch: Partial<Encounter>) =>
    persist(list.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  const remove = (id: string) => persist(list.filter((e) => e.id !== id));

  const addBlank = () => {
    const e: Encounter = {
      id: `e${Date.now()}`,
      name: "",
      affiliation: "",
      topic: "",
      note: "",
      nextAction: "",
      wantAgain: false,
      createdAt: Date.now(),
    };
    persist([e, ...list]);
    setOpenId(e.id);
  };

  const wantAgainCount = list.filter((e) => e.wantAgain).length;

  return (
    <Shell>
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink">会った人</h1>
          <p className="mt-1 text-[12px] text-ink-soft">
            {list.length}人 ・ もう一度 {wantAgainCount}人
          </p>
        </div>
        <button
          onClick={addBlank}
          className="rounded-full bg-accent px-4 py-2 text-[12px] font-bold text-white"
        >
          + 追加
        </button>
      </div>

      <div className="mt-6 space-y-2.5">
        {list.map((e) => {
          const open = openId === e.id;
          return (
            <div key={e.id} className="rounded-2xl border border-line bg-white">
              <button
                onClick={() => setOpenId(open ? null : e.id)}
                className="flex w-full items-center gap-3 p-3.5 text-left"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-[13px] font-bold text-accent">
                  {(e.name || "?").slice(0, 1)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[14px] font-semibold text-ink">
                      {e.name || "名前未入力"}
                    </span>
                    {e.wantAgain && (
                      <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[9px] font-bold text-accent">
                        もう一度
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[11px] text-ink-soft">
                    {[e.affiliation, e.topic].filter(Boolean).join("｜") || "詳細を追加"}
                  </p>
                </div>
                <span className={["text-ink-faint transition-transform", open ? "rotate-90" : ""].join(" ")}>›</span>
              </button>

              {open && (
                <div className="animate-fade-up space-y-3 border-t border-line px-3.5 pb-4 pt-3">
                  <Row label="名前">
                    <Input value={e.name} onChange={(v) => update(e.id, { name: v })} placeholder="名前" />
                  </Row>
                  <Row label="所属">
                    <Input value={e.affiliation} onChange={(v) => update(e.id, { affiliation: v })} placeholder="所属" />
                  </Row>
                  <Row label="テーマ">
                    <Input value={e.topic} onChange={(v) => update(e.id, { topic: v })} placeholder="話したテーマ" />
                  </Row>
                  <Row label="メモ">
                    <Area value={e.note} onChange={(v) => update(e.id, { note: v })} placeholder="話した内容・印象" />
                  </Row>
                  <Row label="次の一手">
                    <Input
                      value={e.nextAction}
                      onChange={(v) => update(e.id, { nextAction: v })}
                      placeholder="Slackで資料を送る など"
                    />
                  </Row>

                  <div className="flex items-center justify-between pt-1">
                    <label className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                      <input
                        type="checkbox"
                        checked={e.wantAgain}
                        onChange={(ev) => update(e.id, { wantAgain: ev.target.checked })}
                        className="h-4 w-4 accent-[var(--color-accent)]"
                      />
                      もう一度話したい
                    </label>
                    <button onClick={() => remove(e.id)} className="text-[12px] font-semibold text-ink-faint hover:text-accent">
                      削除
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {list.length === 0 && (
          <div className="rounded-2xl border border-dashed border-line py-12 text-center">
            <p className="text-[13px] text-ink-faint">まだ記録がありません。</p>
            <p className="mt-1 text-[12px] text-ink-faint">レーダーで話した人を追加しましょう。</p>
          </div>
        )}
      </div>
    </Shell>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="w-12 shrink-0 pt-2.5 text-[11px] font-semibold text-ink-faint">{label}</span>
      <div className="flex-1">{children}</div>
    </div>
  );
}

function Input({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-xl border border-line bg-paper px-3 py-2 text-[13px] text-ink outline-none placeholder:text-ink-faint/70 focus:border-accent"
    />
  );
}

function Area({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={2}
      className="w-full resize-none rounded-xl border border-line bg-paper px-3 py-2 text-[13px] text-ink outline-none placeholder:text-ink-faint/70 focus:border-accent"
    />
  );
}
