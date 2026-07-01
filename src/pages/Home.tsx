import { useNavigate } from "react-router-dom";
import { loadProfile } from "../lib/storage";

export default function Home() {
  const navigate = useNavigate();
  const hasProfile = loadProfile() !== null;

  return (
    <div className="relative mx-auto flex min-h-dvh w-full max-w-[440px] flex-col overflow-hidden px-6">
      {/* faint circular grid backdrop */}
      <GridBackdrop />

      <header className="relative z-10 flex items-center justify-between pt-8">
        <span className="text-[11px] font-semibold tracking-[0.2em] text-ink-faint">IVS 2026</span>
        <span className="rounded-full border border-line bg-white/70 px-3 py-1 text-[10px] font-semibold tracking-wide text-ink-soft">
          人勘ソナー
        </span>
      </header>

      <main className="relative z-10 flex flex-1 flex-col justify-center">
        <p className="mb-6 text-[15px] font-medium leading-relaxed text-ink-soft">
          どちらに行ったら、
          <br />
          誰と話せる？
        </p>

        <h1 className="font-display text-[64px] font-bold leading-[0.92] tracking-tight text-ink">
          PERSONA
          <br />
          <span className="text-accent">SONAR</span>
        </h1>

        <p className="mt-7 max-w-[19rem] text-[13px] leading-relaxed text-ink-soft">
          IVS会場を中心に360度、周囲に存在するペルソナ・スキル・議論テーマを方角別に放射状グラフで可視化。
          人の位置を追跡するのではなく、会場の“人勘”を可視化します。
        </p>
      </main>

      <footer className="relative z-10 space-y-3 pb-12">
        <button
          onClick={() => navigate(hasProfile ? "/radar" : "/onboarding")}
          className="w-full rounded-full bg-accent py-4 text-[15px] font-bold text-white transition-transform active:scale-[0.99]"
        >
          はじめる
        </button>
        <button
          onClick={() => navigate("/radar")}
          className="w-full py-1 text-center text-[13px] font-semibold text-ink-soft hover:text-ink"
        >
          デモを見る →
        </button>
      </footer>
    </div>
  );
}

function GridBackdrop() {
  return (
    <svg
      className="pointer-events-none absolute -right-24 top-8 z-0 opacity-[0.55]"
      width="440"
      height="440"
      viewBox="0 0 440 440"
      fill="none"
      aria-hidden
    >
      {[60, 110, 160, 210].map((r) => (
        <circle key={r} cx="300" cy="150" r={r} stroke="var(--color-line)" strokeWidth="1" />
      ))}
      {[0, 45, 90, 135].map((a) => {
        const rad = (a * Math.PI) / 180;
        return (
          <line
            key={a}
            x1={300 - 210 * Math.cos(rad)}
            y1={150 - 210 * Math.sin(rad)}
            x2={300 + 210 * Math.cos(rad)}
            y2={150 + 210 * Math.sin(rad)}
            stroke="var(--color-line)"
            strokeWidth="1"
          />
        );
      })}
      <circle cx="300" cy="150" r="4" fill="var(--color-accent)" />
    </svg>
  );
}
