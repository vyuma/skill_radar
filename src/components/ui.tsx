import type { ReactNode } from "react";

// --- Chip: selectable / filter tag ---
export function Chip({
  label,
  active,
  onClick,
  size = "md",
}: {
  label: string;
  active?: boolean;
  onClick?: () => void;
  size?: "sm" | "md";
}) {
  const pad = size === "sm" ? "px-2.5 py-1 text-[11px]" : "px-3.5 py-1.5 text-[13px]";
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "rounded-full border font-medium transition-colors",
        pad,
        active
          ? "border-accent bg-accent text-white"
          : "border-line bg-white text-ink-soft hover:border-accent/50",
      ].join(" ")}
    >
      {label}
    </button>
  );
}

// --- Static pill (non-interactive tag) ---
export function Pill({ label, tone = "line" }: { label: string; tone?: "line" | "accent" }) {
  return (
    <span
      className={[
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium",
        tone === "accent" ? "bg-accent-soft text-accent" : "bg-white border border-line text-ink-soft",
      ].join(" ")}
    >
      {label}
    </span>
  );
}

// --- Segmented control ---
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { key: T; label: string; caption?: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex rounded-full border border-line bg-white p-1">
      {options.map((o) => {
        const active = o.key === value;
        return (
          <button
            key={o.key}
            type="button"
            onClick={() => onChange(o.key)}
            className={[
              "flex-1 rounded-full px-3 py-1.5 text-center transition-colors",
              active ? "bg-ink text-white" : "text-ink-soft hover:text-ink",
            ].join(" ")}
          >
            <span className="block text-[13px] font-semibold leading-tight">{o.label}</span>
            {o.caption && (
              <span className={["block text-[9px] leading-tight", active ? "text-white/70" : "text-ink-faint"].join(" ")}>
                {o.caption}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// --- Page shell: centred mobile-first column ---
export function Shell({ children, pad = true }: { children: ReactNode; pad?: boolean }) {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-[440px]">
      <div className={pad ? "px-5 pb-28 pt-6" : "pb-28"}>{children}</div>
    </div>
  );
}
