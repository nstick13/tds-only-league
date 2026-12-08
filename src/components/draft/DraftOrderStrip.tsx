"use client";

import { useEffect, useRef } from "react";
import { PixelPanel } from "@/components/ui/PixelPanel";
import type { DraftOrderRow, Player, Profile, RosterPick } from "@/lib/types";

export interface DraftOrderStripProps {
  draftOrder: DraftOrderRow[];
  managers: Profile[];
  currentPickNumber: number | null;
  currentUserId: string | null;
  /** Picks made so far; matched to the strip by pick_number. */
  picks: RosterPick[];
  playersById: Map<string, Player>;
}

/** "Josh Allen" → "J. Allen", so it fits a strip tile. */
function shortName(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length < 2) return name;
  return `${parts[0][0]}. ${parts.slice(1).join(" ")}`;
}

function nameFor(managers: Profile[], managerId: string | null): string {
  if (!managerId) return "TBD";
  const manager = managers.find((m) => m.id === managerId);
  return manager?.display_name ?? "Unknown";
}

/** ON THE CLOCK banner + a scrollable strip of the full 48-pick snake order. */
export function DraftOrderStrip({
  draftOrder,
  managers,
  currentPickNumber,
  currentUserId,
  picks,
  playersById,
}: DraftOrderStripProps) {
  const playerByPick = new Map<number, Player>();
  for (const pick of picks) {
    if (pick.pick_number === null) continue;
    const player = playersById.get(pick.player_id);
    if (player) playerByPick.set(pick.pick_number, player);
  }

  const onTheClock =
    currentPickNumber !== null
      ? draftOrder.find((r) => r.pick_number === currentPickNumber)
      : undefined;

  const isMe = onTheClock?.manager_id === currentUserId;

  const stripRef = useRef<HTMLDivElement>(null);
  const currentPickRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    currentPickRef.current?.scrollIntoView({
      inline: "center",
      block: "nearest",
    });
  }, [currentPickNumber]);

  return (
    <PixelPanel raised className="flex flex-col gap-3">
      <div className="text-center">
        {currentPickNumber === null ? (
          <p className="font-pixel text-sm text-retro-green">Draft complete!</p>
        ) : (
          <>
            <p className="font-mono text-base text-retro-offwhite/70 uppercase">
              Pick #{currentPickNumber}
            </p>
            <p
              className={[
                "font-pixel text-base sm:text-lg",
                isMe ? "text-retro-green animate-pulse" : "text-retro-yellow",
              ].join(" ")}
            >
              {isMe
                ? "ON THE CLOCK: YOU!"
                : `ON THE CLOCK: ${nameFor(managers, onTheClock?.manager_id ?? null)}`}
            </p>
          </>
        )}
      </div>

      <div ref={stripRef} className="flex gap-1 overflow-x-auto pb-1">
        {draftOrder.map((row) => {
          const isCurrent = row.pick_number === currentPickNumber;
          const isPast =
            currentPickNumber !== null && row.pick_number < currentPickNumber;
          const drafted = playerByPick.get(row.pick_number);
          const managerName = nameFor(managers, row.manager_id);
          return (
            <div
              key={row.pick_number}
              ref={isCurrent ? currentPickRef : undefined}
              className={[
                "flex flex-col items-center justify-center shrink-0 w-20 h-16 border-2 px-1",
                isCurrent
                  ? "border-retro-yellow bg-retro-yellow text-field"
                  : isPast
                    ? "border-retro-offwhite/20 bg-field-dark text-retro-offwhite/60"
                    : "border-retro-offwhite/40 bg-field text-retro-offwhite",
              ].join(" ")}
              title={
                drafted
                  ? `${managerName}: ${drafted.name} (${drafted.position})`
                  : managerName
              }
            >
              <span className="font-pixel text-[9px]">#{row.pick_number}</span>
              <span className="font-mono text-[11px] truncate w-full text-center">
                {managerName}
              </span>
              {drafted ? (
                <span className="font-mono text-[11px] truncate w-full text-center text-retro-yellow">
                  {shortName(drafted.name)} {drafted.position}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    </PixelPanel>
  );
}
