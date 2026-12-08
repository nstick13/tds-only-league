import { PixelPanel } from "@/components/ui/PixelPanel";
import type { AwardPick, WeeklyAwards } from "@/lib/awards";
import type { Player } from "@/lib/types";

interface AwardsPanelProps {
  stageName: string;
  awards: WeeklyAwards;
  nameByManagerId: Map<string, string>;
  playerById: Map<string, Player>;
}

function tdLabel(n: number) {
  return `${n} TD${n === 1 ? "" : "s"}`;
}

/** The latest finalized week's awards, for bragging and group-chat screenshots. */
export function AwardsPanel({ stageName, awards, nameByManagerId, playerById }: AwardsPanelProps) {
  const manager = (id: string) => nameByManagerId.get(id) ?? "Manager";
  const player = (p: AwardPick) => {
    const pl = playerById.get(p.playerId);
    return pl ? `${pl.name} ${pl.position}` : "Unknown player";
  };
  const pickLabel = (p: AwardPick) => (p.pickNumber != null ? `pick #${p.pickNumber}` : "added late");

  const items: { icon: string; title: string; who: string; line: string }[] = [];
  if (awards.winner) {
    items.push({
      icon: "👑",
      title: "Week Winner",
      who: manager(awards.winner.managerId),
      line: `${awards.winner.points} pts · ${tdLabel(awards.winner.tds)}`,
    });
  }
  if (awards.steal) {
    items.push({
      icon: "💎",
      title: "Steal of the Week",
      who: manager(awards.steal.managerId),
      line: `${player(awards.steal)}, ${pickLabel(awards.steal)} · ${tdLabel(awards.steal.tds)}`,
    });
  }
  if (awards.vulture) {
    items.push({
      icon: "🦅",
      title: "Vulture",
      who: manager(awards.vulture.managerId),
      line: `${player(awards.vulture)} · ${tdLabel(awards.vulture.tds)}`,
    });
  }
  if (awards.bust) {
    items.push({
      icon: "💀",
      title: "Bust of the Week",
      who: manager(awards.bust.managerId),
      line: `${player(awards.bust)}, ${pickLabel(awards.bust)} · 0 TDs`,
    });
  }
  if (awards.spoon) {
    items.push({
      icon: "🥄",
      title: "Wooden Spoon",
      who: manager(awards.spoon.managerId),
      line: `${awards.spoon.points} pts · gets the Loser's Theme`,
    });
  }

  if (items.length === 0) return null;

  return (
    <PixelPanel raised className="flex flex-col gap-3">
      <h2 className="font-pixel text-base text-retro-yellow">{stageName} Awards</h2>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {items.map((item) => (
          <li
            key={item.title}
            className="flex items-start gap-3 border-2 border-retro-offwhite/30 bg-field px-3 py-2"
          >
            <span className="text-3xl leading-none pt-1" aria-hidden="true">
              {item.icon}
            </span>
            <span className="flex flex-col min-w-0">
              <span className="font-pixel text-[10px] uppercase text-retro-offwhite/70">
                {item.title}
              </span>
              <span className="font-pixel text-xs text-retro-yellow truncate">{item.who}</span>
              <span className="font-mono text-base text-retro-offwhite/80">{item.line}</span>
            </span>
          </li>
        ))}
      </ul>
    </PixelPanel>
  );
}
