// Shared radar aggregation used by both the chart (heat glow) and the page (hot chip).

import { DIRECTIONS } from "./constants";
import type { Direction, RadarPerson } from "./types";

export const primaryPersona = (p: RadarPerson) => p.personas[0] ?? "事業開発";

export interface DirStat {
  count: number;
  /** Most common primary persona in this direction. */
  dominant: string;
  /** 0..1 density relative to the busiest direction. */
  norm: number;
}

export interface RadarStats {
  byDir: Record<Direction, DirStat>;
  hottest: { direction: Direction; dominant: string; count: number } | null;
}

export function computeStats(people: RadarPerson[]): RadarStats {
  const byDir = {} as Record<Direction, DirStat>;
  const personaTally = {} as Record<Direction, Map<string, number>>;

  DIRECTIONS.forEach((d) => {
    byDir[d.key] = { count: 0, dominant: "", norm: 0 };
    personaTally[d.key] = new Map();
  });

  for (const p of people) {
    byDir[p.direction].count += 1;
    const tally = personaTally[p.direction];
    const key = primaryPersona(p);
    tally.set(key, (tally.get(key) ?? 0) + 1);
  }

  const maxCount = Math.max(1, ...DIRECTIONS.map((d) => byDir[d.key].count));

  let hottest: RadarStats["hottest"] = null;
  for (const d of DIRECTIONS) {
    const stat = byDir[d.key];
    stat.norm = stat.count / maxCount;
    stat.dominant =
      [...personaTally[d.key].entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
    if (stat.count > 0 && (!hottest || stat.count > hottest.count)) {
      hottest = { direction: d.key, dominant: stat.dominant, count: stat.count };
    }
  }

  return { byDir, hottest };
}
