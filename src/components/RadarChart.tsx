import { useMemo } from "react";
import { DIRECTIONS, PERSONA_COLOR } from "../lib/constants";
import { computeStats, primaryPersona } from "../lib/radar";
import type { RadarPerson } from "../lib/types";

const PERSONA_KEYS = Object.keys(PERSONA_COLOR);
const gradId = (persona: string) => `heat-${Math.max(0, PERSONA_KEYS.indexOf(persona))}`;

const SIZE = 340;
const CX = SIZE / 2;
const CY = SIZE / 2;
const R = 150; // outer radius
const R_INNER = R * 0.32; // where bars start
const BAR_MAX = R * 0.6; // max total bar length
const BINS = 72; // thin bars around the full circle
const BIN_DEG = 360 / BINS;
const BAR_WIDTH = 3.1;

const OPENNESS_ORDER = { high: 0, medium: 1, low: 2 } as const;

/** Compass angle (deg, 0=N, clockwise) + radius → svg point. */
function polar(angleDeg: number, radius: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  return [CX + radius * Math.sin(rad), CY - radius * Math.cos(rad)];
}

/** Fine angle for a person: base direction + jitter, kept inside the 45° wedge. */
function personAngle(p: RadarPerson): number {
  const base = DIRECTIONS.find((d) => d.key === p.direction)!.angle;
  return (base + (p.spread - 0.5) * 42 + 360) % 360;
}

interface Bin {
  index: number;
  angle: number;
  people: RadarPerson[];
  segments: { persona: string; count: number }[];
  total: number;
}

interface Props {
  people: RadarPerson[];
  selectedId: string | null;
  onSelect: (p: RadarPerson) => void;
}

export default function RadarChart({ people, selectedId, onSelect }: Props) {
  const { bins, maxTotal, stats } = useMemo(() => {
    const grouped: RadarPerson[][] = Array.from({ length: BINS }, () => []);
    for (const p of people) {
      const idx = Math.floor(personAngle(p) / BIN_DEG) % BINS;
      grouped[idx].push(p);
    }

    const bins: Bin[] = grouped.map((group, index) => {
      const byPersona = new Map<string, number>();
      for (const p of group) byPersona.set(primaryPersona(p), (byPersona.get(primaryPersona(p)) ?? 0) + 1);
      // Stack larger categories first (inner) for a tidy silhouette.
      const segments = [...byPersona.entries()]
        .map(([persona, count]) => ({ persona, count }))
        .sort((a, b) => b.count - a.count);
      return { index, angle: index * BIN_DEG + BIN_DEG / 2, people: group, segments, total: group.length };
    });

    const maxTotal = Math.max(1, ...bins.map((b) => b.total));

    return { bins, maxTotal, stats: computeStats(people) };
  }, [people]);

  const unit = BAR_MAX / maxTotal;
  const selectedBin = selectedId
    ? bins.find((b) => b.people.some((p) => p.id === selectedId))?.index ?? null
    : null;

  const pickFromBin = (b: Bin) => {
    if (!b.people.length) return;
    const best = [...b.people].sort((a, c) => OPENNESS_ORDER[a.openness] - OPENNESS_ORDER[c.openness])[0];
    onSelect(best);
  };

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="w-full h-auto select-none"
      role="img"
      aria-label="会場の人の分布を放射状の積み上げグラフで表示"
    >
      <defs>
        {/* soft blur for the translucent heat aura */}
        <filter id="heatBlur" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        {/* one radial gradient per persona colour */}
        {PERSONA_KEYS.map((persona, i) => (
          <radialGradient key={persona} id={`heat-${i}`}>
            <stop offset="0%" stopColor={PERSONA_COLOR[persona]} stopOpacity="0.95" />
            <stop offset="55%" stopColor={PERSONA_COLOR[persona]} stopOpacity="0.35" />
            <stop offset="100%" stopColor={PERSONA_COLOR[persona]} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>

      {/* translucent heat aura — where a persona/skill is dense right now */}
      <g style={{ mixBlendMode: "multiply" }}>
        {DIRECTIONS.map((d) => {
          const s = stats.byDir[d.key];
          if (!s.count || !s.dominant) return null;
          const [gx, gy] = polar(d.angle, R_INNER + BAR_MAX * 0.52);
          const radius = 26 + s.norm * 44;
          return (
            <circle
              key={d.key}
              cx={gx}
              cy={gy}
              r={radius}
              fill={`url(#${gradId(s.dominant)})`}
              opacity={0.28 + s.norm * 0.45}
              filter="url(#heatBlur)"
            />
          );
        })}
      </g>

      {/* concentric guide rings */}
      {[R_INNER, R_INNER + BAR_MAX * 0.5, R_INNER + BAR_MAX].map((r, i) => (
        <circle key={i} cx={CX} cy={CY} r={r} fill="none" stroke="var(--color-line)" strokeWidth={1} />
      ))}

      {/* faint compass cross */}
      {[0, 90].map((a) => {
        const [x1, y1] = polar(a, R + 4);
        const [x2, y2] = polar(a + 180, R + 4);
        return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--color-line)" strokeWidth={1} />;
      })}

      {/* sonar ping */}
      <circle
        cx={CX}
        cy={CY}
        r={R_INNER + BAR_MAX}
        fill="var(--color-accent)"
        fillOpacity={0.05}
        className="animate-sonar"
        style={{ transformOrigin: `${CX}px ${CY}px` }}
      />

      {/* radial stacked bars */}
      {bins.map((b) => {
        if (!b.total) return null;
        const dimmed = selectedBin !== null && selectedBin !== b.index;
        let r0 = R_INNER;
        return (
          <g
            key={b.index}
            className="cursor-pointer"
            onClick={() => pickFromBin(b)}
            opacity={dimmed ? 0.4 : 1}
          >
            {/* invisible fat hit target */}
            <line
              x1={polar(b.angle, R_INNER)[0]}
              y1={polar(b.angle, R_INNER)[1]}
              x2={polar(b.angle, R_INNER + b.total * unit)[0]}
              y2={polar(b.angle, R_INNER + b.total * unit)[1]}
              stroke="transparent"
              strokeWidth={9}
            />
            {b.segments.map((seg) => {
              const len = seg.count * unit;
              const [x1, y1] = polar(b.angle, r0);
              const [x2, y2] = polar(b.angle, r0 + len);
              r0 += len;
              return (
                <line
                  key={seg.persona}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={PERSONA_COLOR[seg.persona] ?? "var(--color-accent)"}
                  strokeWidth={BAR_WIDTH}
                  strokeLinecap="butt"
                />
              );
            })}
          </g>
        );
      })}

      {/* direction labels + counts */}
      {DIRECTIONS.map((d) => {
        const [x, y] = polar(d.angle, R + 18);
        return (
          <g key={d.key}>
            <text x={x} y={y - 3} textAnchor="middle" dominantBaseline="middle" fontSize={11} fontWeight={600} fill="var(--color-ink-soft)">
              {d.label}
            </text>
            <text x={x} y={y + 9} textAnchor="middle" dominantBaseline="middle" fontSize={9} fill="var(--color-ink-faint)">
              {stats.byDir[d.key].count}人
            </text>
          </g>
        );
      })}

      {/* hottest direction marker */}
      {stats.hottest && (() => {
        const angle = DIRECTIONS.find((d) => d.key === stats.hottest!.direction)!.angle;
        const [hx, hy] = polar(angle, R_INNER + BAR_MAX + 14);
        const color = PERSONA_COLOR[stats.hottest.dominant] ?? "var(--color-accent)";
        return (
          <g>
            <circle cx={hx} cy={hy} r={9} fill={color} fillOpacity={0.16} className="animate-sonar" style={{ transformOrigin: `${hx}px ${hy}px` }} />
            <circle cx={hx} cy={hy} r={4} fill={color} />
            <text x={hx} y={hy - 12} textAnchor="middle" fontSize={9} fontWeight={700} fill={color} letterSpacing="0.06em">
              HOT
            </text>
          </g>
        );
      })()}

      {/* center self marker */}
      <circle cx={CX} cy={CY} r={R_INNER - 6} fill="var(--color-paper)" stroke="var(--color-line)" strokeWidth={1} />
      <circle cx={CX} cy={CY} r={14} fill="var(--color-ink)" />
      <text x={CX} y={CY + 1} textAnchor="middle" dominantBaseline="middle" fontSize={10} fontWeight={700} fill="#fff" letterSpacing="0.06em">
        YOU
      </text>
    </svg>
  );
}
