import type { Stage } from "@/lib/types";

/**
 * Whether managers can enter or change an SNF + MNF guess for this stage
 * right now. Mirrors public.guess_window_open (0017_open_guess_board.sql),
 * which is the real authority — this only decides what the page shows.
 *
 * Open board: from the draft opening until Sunday night kickoff, even after
 * rosters lock. Until sync-schedule has recorded that kickoff, it falls back
 * to the draft's own window (open, before first kickoff).
 */
export function isGuessWindowOpen(
  stage: Pick<Stage, "status" | "open_guess_board" | "snf_kickoff_at" | "first_kickoff_at">,
  now: Date = new Date(),
): boolean {
  if (stage.open_guess_board && stage.snf_kickoff_at) {
    return (
      (stage.status === "draft_open" || stage.status === "locked") &&
      now < new Date(stage.snf_kickoff_at)
    );
  }
  return (
    stage.status === "draft_open" &&
    (!stage.first_kickoff_at || now < new Date(stage.first_kickoff_at))
  );
}

/** When the guess board closes, if known — the SNF kickoff on open-board weeks. */
export function guessLockAt(
  stage: Pick<Stage, "open_guess_board" | "snf_kickoff_at" | "first_kickoff_at">,
): string | null {
  return stage.open_guess_board && stage.snf_kickoff_at
    ? stage.snf_kickoff_at
    : stage.first_kickoff_at;
}
