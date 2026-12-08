import { cache } from "react";
import { getStages } from "./stages";
import { getWeeklyResults } from "./results";
import type { Stage } from "@/lib/types";

export interface Reigning {
  /** The most recently finalized week, or null before any week is final. */
  stage: Stage | null;
  /** Rank 1 of that week (more than one on a tie). Wears the crown. */
  championIds: Set<string>;
  /** Last place of that week (more than one on a tie). Gets the Loser's Theme. */
  lastPlaceIds: Set<string>;
}

/**
 * Who won and who finished last in the latest finalized week. Both titles
 * hold until the next week is finalized. Cached per request, since the root
 * layout, app layout and pages can all ask.
 */
export const getReigning = cache(async (): Promise<Reigning> => {
  const empty: Reigning = { stage: null, championIds: new Set(), lastPlaceIds: new Set() };

  const stages = await getStages();
  const latest = stages
    .filter((s) => s.status === "finalized")
    .sort((a, b) => b.ordinal - a.ordinal)[0];
  if (!latest) return empty;

  const results = (await getWeeklyResults(latest.id)).filter((r) => r.rank != null);
  if (results.length === 0) return { ...empty, stage: latest };

  const worst = Math.max(...results.map((r) => r.rank as number));
  return {
    stage: latest,
    championIds: new Set(results.filter((r) => r.rank === 1).map((r) => r.manager_id)),
    // With one manager there is no "last".
    lastPlaceIds:
      worst > 1
        ? new Set(results.filter((r) => r.rank === worst).map((r) => r.manager_id))
        : new Set(),
  };
});

export const CROWN = "👑";

/** "Stick!" → "Stick! 👑" for the reigning champion. */
export function crownName(name: string, managerId: string, reigning: Reigning): string {
  return reigning.championIds.has(managerId) ? `${name} ${CROWN}` : name;
}
