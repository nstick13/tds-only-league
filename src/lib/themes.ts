/**
 * App color themes. The palettes themselves live in src/app/globals.css
 * (as CSS variables keyed on <html data-theme="...">); this list is what the
 * picker shows and what the theme cookie may hold. Keep the two in step.
 *
 * The choice is per device (a cookie), not per account, so it needs no
 * database change and renders server-side with no flash of the default.
 */
export const THEME_COOKIE = "theme";

export interface ThemeOption {
  id: string;
  label: string;
  blurb: string;
  /** Swatches for the picker: background, panel, accent. */
  swatches: [string, string, string];
}

export const THEMES: ThemeOption[] = [
  {
    id: "field",
    label: "Night Game",
    blurb: "The original: turf green and yellow.",
    swatches: ["#0f5132", "#178a4c", "#ffdd00"],
  },
  {
    id: "buckeyes",
    label: "Buckeyes",
    blurb: "Scarlet and gray.",
    swatches: ["#8a0b0b", "#b01616", "#d7dbe0"],
  },
  {
    id: "browns",
    label: "Browns",
    blurb: "Brown and orange.",
    swatches: ["#3b2408", "#5c3810", "#ff6a1a"],
  },
  {
    id: "chalkboard",
    label: "Chalkboard",
    blurb: "X's and O's on the slate.",
    swatches: ["#233029", "#ecede6", "#f7e678"],
  },
  {
    id: "boxscore",
    label: "Box Score",
    blurb: "Monday morning newsprint.",
    swatches: ["#f4efe1", "#1a1814", "#173a7a"],
  },
  {
    id: "arcade",
    label: "Arcade Blitz",
    blurb: "Neon, scanlines, insert coin.",
    swatches: ["#0a0a14", "#ff2bd6", "#22f0ff"],
  },
  {
    id: "tailgate",
    label: "Tailgate",
    blurb: "Parking lot, grill smoke, cooler blue.",
    swatches: ["#2a2a2d", "#c8102e", "#38bdf8"],
  },
  {
    id: "tundra",
    label: "Frozen Tundra",
    blurb: "Snow game. Bring gloves.",
    swatches: ["#0f2733", "#e6f4fb", "#7dd3fc"],
  },
  {
    id: "mondaynight",
    label: "Monday Night",
    blurb: "Prime time broadcast, under the lights.",
    swatches: ["#05070d", "#1b2233", "#f5b700"],
  },
];

export const DEFAULT_THEME = "field";

/**
 * Forced on whoever finished last in the latest finalized week, until the
 * next week is final. Not in THEMES: nobody can pick it, and a cookie
 * holding it is ignored.
 */
export const LOSER_THEME = "loser";

export function resolveTheme(value: string | undefined | null): string {
  return THEMES.some((t) => t.id === value) ? (value as string) : DEFAULT_THEME;
}
