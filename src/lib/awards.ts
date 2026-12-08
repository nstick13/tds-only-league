import type { PlayerStageStats, RosterPick, WeeklyResult } from "@/lib/types";

/**
 * Weekly awards, worked out from a finalized week's picks, stats and
 * results. Each award is null when nobody qualifies (e.g. no Bust when
 * every drafted player scored).
 */
export interface AwardPick {
  managerId: string;
  playerId: string;
  pickNumber: number | null;
  tds: number;
}

export interface WeeklyAwards {
  /** Rank 1 (first listed on a tie). */
  winner: { managerId: string; points: number; tds: number } | null;
  /** Earliest pick who scored nothing. */
  bust: AwardPick | null;
  /** Latest pick who scored. */
  steal: AwardPick | null;
  /** The player with the most TDs (later pick wins a tie: more impressive). */
  vulture: AwardPick | null;
  /** Last place (first listed on a tie). */
  spoon: { managerId: string; points: number; tds: number } | null;
}

export function computeAwards(
  picks: RosterPick[],
  stats: PlayerStageStats[],
  results: WeeklyResult[],
): WeeklyAwards {
  const tdsByPlayer = new Map(stats.map((s) => [s.player_id, s.pass_td + s.rush_td + s.rec_td]));
  const all: AwardPick[] = picks.map((p) => ({
    managerId: p.manager_id,
    playerId: p.player_id,
    pickNumber: p.pick_number,
    tds: tdsByPlayer.get(p.player_id) ?? 0,
  }));
  const numbered = all
    .filter((p) => p.pickNumber != null)
    .sort((a, b) => (a.pickNumber as number) - (b.pickNumber as number));

  const bust = numbered.find((p) => p.tds === 0) ?? null;
  const steal = [...numbered].reverse().find((p) => p.tds > 0) ?? null;

  let vulture: AwardPick | null = null;
  for (const p of all) {
    if (p.tds === 0) continue;
    if (
      !vulture ||
      p.tds > vulture.tds ||
      (p.tds === vulture.tds && (p.pickNumber ?? 0) > (vulture.pickNumber ?? 0))
    ) {
      vulture = p;
    }
  }
  // A Vulture with one TD is just a guy who scored once.
  if (vulture && vulture.tds < 2) vulture = null;

  const ranked = results.filter((r) => r.rank != null).sort((a, b) => a.rank! - b.rank!);
  const asLine = (r: WeeklyResult | undefined) =>
    r ? { managerId: r.manager_id, points: Number(r.total_points), tds: r.total_tds } : null;

  return {
    winner: asLine(ranked[0]),
    bust,
    steal,
    vulture,
    spoon: ranked.length > 1 ? asLine(ranked[ranked.length - 1]) : null,
  };
}
