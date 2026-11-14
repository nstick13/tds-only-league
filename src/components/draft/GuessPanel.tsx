"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { PixelButton } from "@/components/ui/PixelButton";
import { saveGuess } from "@/app/(app)/draft/actions";
import { subscribeToTable } from "@/lib/realtime";
import { createClient } from "@/lib/supabase/client";
import type { DraftGuess, Profile } from "@/lib/types";

interface GuessPanelProps {
  stageId: number;
  managers: Profile[];
  currentUserId: string | null;
  initialGuesses: DraftGuess[];
  /** Whether guesses can still be entered or changed (see isGuessWindowOpen). */
  open: boolean;
  /** When the board closes — Sunday night kickoff — if known. */
  lockAt: string | null;
  /** Called whenever the board changes, so roster cards can show each guess. */
  onGuessesChange?: (guesses: DraftGuess[]) => void;
}

const LOCK_FORMAT = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZoneName: "short",
});

/**
 * The SNF + MNF guess board: its own game, separate from the picks. Every
 * manager guesses the combined final score of the week's Sunday Night and
 * Monday Night games; closest picks first next week. Guesses are public as
 * they go in, and each number can only be held by one manager — first come,
 * first served. Open from the draft opening until Sunday night kickoff;
 * changing your guess frees your old number.
 */
export function GuessPanel({
  stageId,
  managers,
  currentUserId,
  initialGuesses,
  open,
  lockAt,
  onGuessesChange,
}: GuessPanelProps) {
  const [guesses, setGuesses] = useState(initialGuesses);
  const mine = guesses.find((g) => g.manager_id === currentUserId)?.guess ?? null;
  const [value, setValue] = useState(mine === null ? "" : String(mine));
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [isPending, startTransition] = useTransition();

  const isManager = managers.some((m) => m.id === currentUserId);
  const canGuess = open && isManager;

  const updateGuesses = useCallback(
    (next: DraftGuess[]) => {
      setGuesses(next);
      onGuessesChange?.(next);
    },
    [onGuessesChange],
  );

  const refresh = useCallback(async () => {
    try {
      const { data, error } = await createClient()
        .from("draft_guesses")
        .select("*")
        .eq("stage_id", stageId);
      if (error) throw error;
      updateGuesses((data ?? []) as DraftGuess[]);
    } catch {
      // Best-effort; the next change or a reload catches up.
    }
  }, [stageId, updateGuesses]);

  useEffect(
    () => subscribeToTable("draft_guesses", () => void refresh(), `stage_id=eq.${stageId}`),
    [stageId, refresh],
  );

  const nameById = useMemo(
    () => new Map(managers.map((m) => [m.id, m.display_name ?? "Manager"])),
    [managers],
  );
  const board = useMemo(
    () => [...guesses].sort((a, b) => a.guess - b.guess),
    [guesses],
  );
  const waitingOn = managers.filter((m) => !guesses.some((g) => g.manager_id === m.id));

  const typed = value === "" ? null : Number(value);
  const takenBy =
    typed === null
      ? undefined
      : guesses.find((g) => g.guess === typed && g.manager_id !== currentUserId);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (typed === null || takenBy) return;
    setMessage(null);
    const guess = typed;
    startTransition(async () => {
      const result = await saveGuess(stageId, guess);
      if (result.ok) {
        setMessage({ text: "Guess saved.", ok: true });
      } else {
        setMessage({ text: result.error ?? "Could not save guess.", ok: false });
      }
      await refresh();
    });
  }

  return (
    <PixelPanel
      className={[
        "flex flex-col gap-3",
        canGuess && mine === null ? "!border-retro-yellow" : "",
      ].join(" ")}
    >
      <h2 className="font-pixel text-xs text-retro-yellow">SNF + MNF Total</h2>
      <p className="font-mono text-base text-retro-offwhite/80">
        Guess the combined final score of Sunday Night and Monday Night Football.
        Closest guess picks first next week. Guesses are public, and each number
        can only be taken once — first come, first served.
      </p>
      <p className="font-mono text-base text-retro-offwhite/80">
        {open ? (
          lockAt ? (
            <>
              Change yours any time until Sunday night kickoff:{" "}
              <span className="text-retro-yellow" suppressHydrationWarning>
                {LOCK_FORMAT.format(new Date(lockAt))}
              </span>
              .
            </>
          ) : (
            "Change yours any time until Sunday night kickoff."
          )
        ) : (
          "Guesses are locked for this week."
        )}
      </p>

      {canGuess ? (
        <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-3">
          <input
            type="number"
            inputMode="numeric"
            required
            min={0}
            max={300}
            step={1}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setMessage(null);
            }}
            aria-label="Combined SNF and MNF score guess"
            className="w-28 bg-field border-2 border-retro-offwhite px-3 py-2 font-mono text-lg text-retro-offwhite"
          />
          <PixelButton
            type="submit"
            className="!px-3 !py-2 !text-[10px]"
            disabled={isPending || typed === null || typed === mine || Boolean(takenBy)}
          >
            {isPending ? "Saving..." : mine === null ? "Save Guess" : "Change Guess"}
          </PixelButton>
          {takenBy ? (
            <span className="font-mono text-base text-retro-red">
              {typed} is taken by {nameById.get(takenBy.manager_id) ?? "another manager"}.
            </span>
          ) : mine !== null && !message ? (
            <span className="font-mono text-base text-retro-offwhite/70">Your guess: {mine}</span>
          ) : null}
        </form>
      ) : null}

      {message ? (
        <p
          className={[
            "font-mono text-base",
            message.ok ? "text-retro-green" : "text-retro-red",
          ].join(" ")}
        >
          {message.text}
        </p>
      ) : null}

      {board.length > 0 ? (
        <ul className="flex flex-col gap-1 font-mono text-lg">
          {board.map((g) => (
            <li key={g.manager_id} className="flex justify-between gap-4">
              <span
                className={
                  g.manager_id === currentUserId ? "text-retro-yellow" : "text-retro-offwhite"
                }
              >
                {nameById.get(g.manager_id) ?? "Manager"}
                {g.manager_id === currentUserId ? " (you)" : ""}
              </span>
              <span className="text-retro-yellow">{g.guess}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="font-mono text-base text-retro-offwhite/50 italic">No guesses yet.</p>
      )}

      {waitingOn.length > 0 ? (
        <p className="font-mono text-base text-retro-offwhite/50">
          {open ? "Still waiting on" : "No guess"}: {waitingOn.map((m) => nameById.get(m.id)).join(", ")}
          {open ? " — no guess picks last next week." : ""}
        </p>
      ) : null}
    </PixelPanel>
  );
}
