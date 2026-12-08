"use client";

import { useState } from "react";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { THEMES, THEME_COOKIE } from "@/lib/themes";

/**
 * Pick a color theme for this device. Applies instantly by swapping
 * data-theme on <html>, and saves a cookie so the server renders it next time.
 */
export function ThemePicker({
  initialTheme,
  lockedLastPlace = null,
}: {
  initialTheme: string;
  /** Week name when this manager finished last and is stuck in the Loser's Theme. */
  lockedLastPlace?: string | null;
}) {
  const [theme, setTheme] = useState(initialTheme);

  function choose(id: string) {
    setTheme(id);
    // Saved for later, but the Loser's Theme stays on screen until it ends.
    if (!lockedLastPlace) document.documentElement.dataset.theme = id;
    document.cookie = `${THEME_COOKIE}=${id}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  }

  return (
    <PixelPanel className="flex flex-col gap-3">
      <h2 className="font-pixel text-sm text-retro-yellow">Theme</h2>
      <p className="font-mono text-base text-retro-offwhite/80">
        Saved on this device only.
      </p>
      {lockedLastPlace ? (
        <p className="font-mono text-base text-retro-red">
          You finished last in {lockedLastPlace}, so you&apos;re in the Loser&apos;s Theme until
          the next week is final. Pick what you want back afterwards.
        </p>
      ) : null}
      <div className="flex flex-col gap-2" role="radiogroup" aria-label="Theme">
        {THEMES.map((t) => {
          const selected = t.id === theme;
          return (
            <button
              key={t.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => choose(t.id)}
              className={[
                "flex items-center gap-3 border-2 px-3 py-2 text-left",
                selected
                  ? "border-retro-yellow bg-field-dark"
                  : "border-retro-offwhite/30 bg-field hover:border-retro-offwhite/70",
              ].join(" ")}
            >
              <span className="flex shrink-0 border-2 border-retro-offwhite/50">
                {t.swatches.map((c) => (
                  <span key={c} className="block w-4 h-6" style={{ backgroundColor: c }} />
                ))}
              </span>
              <span className="flex flex-col">
                <span className="font-pixel text-[10px] text-retro-offwhite">
                  {t.label}
                  {selected ? " ✓" : ""}
                </span>
                <span className="font-mono text-base text-retro-offwhite/70">{t.blurb}</span>
              </span>
            </button>
          );
        })}
      </div>
    </PixelPanel>
  );
}
