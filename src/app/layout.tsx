import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { cache } from "react";
import { cookies } from "next/headers";
import "./globals.css";
import { LOSER_THEME, THEME_COOKIE, resolveTheme } from "@/lib/themes";
import { createClient } from "@/lib/supabase/server";
import { getReigning } from "@/lib/db/reigning";
import { ThemeDecor } from "@/components/theme/ThemeDecor";

// Fonts are self-hosted from src/fonts (latin subsets, all OFL) rather than
// fetched from Google at build time. With next/font/google, Vercel's server
// and CSS builds hashed Press Start 2P and VT323 differently, so the page
// asked for a font name the stylesheet never defined and fell back to a
// system font. Local files hash the same in every build.
//
// Retro font pairing for the whole app:
// - Press Start 2P: headings, labels, scores (blocky 8-bit display type)
// - VT323: body / dense text (readable monospace with a retro-terminal feel)
const pressStart2P = localFont({
  src: "../fonts/press-start-2p-400.woff2",
  weight: "400",
  variable: "--font-press-start",
  display: "swap",
});

const vt323 = localFont({
  src: "../fonts/vt323-400.woff2",
  weight: "400",
  variable: "--font-vt323",
  display: "swap",
});

// Theme fonts. Not preloaded: only the chosen theme's faces get downloaded.
// Chalkboard
const cabinSketch = localFont({
  src: [
    { path: "../fonts/cabin-sketch-400.woff2", weight: "400" },
    { path: "../fonts/cabin-sketch-700.woff2", weight: "700" },
  ],
  variable: "--font-cabin-sketch",
  display: "swap",
  preload: false,
});
const patrickHand = localFont({
  src: "../fonts/patrick-hand-400.woff2",
  weight: "400",
  variable: "--font-patrick-hand",
  display: "swap",
  preload: false,
});
// Box Score (Playfair is a variable font: one file covers 700-900)
const playfair = localFont({
  src: "../fonts/playfair-display.woff2",
  weight: "700 900",
  variable: "--font-playfair",
  display: "swap",
  preload: false,
});
const oldStandard = localFont({
  src: [
    { path: "../fonts/old-standard-tt-400.woff2", weight: "400" },
    { path: "../fonts/old-standard-tt-700.woff2", weight: "700" },
  ],
  variable: "--font-old-standard",
  display: "swap",
  preload: false,
});
const blackletter = localFont({
  src: "../fonts/unifrakturmaguntia-400.woff2",
  weight: "400",
  variable: "--font-blackletter",
  display: "swap",
  preload: false,
});
// Loser's Theme
const comicNeue = localFont({
  src: [
    { path: "../fonts/comic-neue-400.woff2", weight: "400" },
    { path: "../fonts/comic-neue-700.woff2", weight: "700" },
  ],
  variable: "--font-comic",
  display: "swap",
  preload: false,
});

const fontVariables = [
  pressStart2P,
  vt323,
  cabinSketch,
  patrickHand,
  playfair,
  oldStandard,
  blackletter,
  comicNeue,
]
  .map((f) => f.variable)
  .join(" ");

export const metadata: Metadata = {
  title: "TD's Only League",
  description: "8-manager private fantasy football league. TDs only.",
  manifest: "/manifest.json",
  // iOS only offers Web Push to a site launched from the home screen, so the
  // install path is a feature, not a nicety: appleWebApp gives the launcher
  // the right name and a status bar that matches the field-dark header.
  appleWebApp: {
    capable: true,
    title: "TD's Only",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
};

// Browser chrome color per theme: each theme's field-dark.
const THEME_COLOR: Record<string, string> = {
  field: "#07301d",
  buckeyes: "#420606",
  browns: "#221504",
  chalkboard: "#141c17",
  boxscore: "#e3d9c0",
  arcade: "#000000",
  tailgate: "#1c1c1f",
  tundra: "#081820",
  mondaynight: "#000000",
  loser: "#ffd6ec",
};

/** The cookie's theme, unless the signed-in user finished last last week. */
const currentTheme = cache(async (): Promise<string> => {
  const store = await cookies();
  const chosen = resolveTheme(store.get(THEME_COOKIE)?.value);
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user && (await getReigning()).lastPlaceIds.has(user.id)) return LOSER_THEME;
  } catch {
    // Never let the joke break a page.
  }
  return chosen;
});

export async function generateViewport(): Promise<Viewport> {
  return {
    themeColor: THEME_COLOR[await currentTheme()] ?? THEME_COLOR.field,
    // The scoreboard is dense on a phone; let people pinch it if they want.
    width: "device-width",
    initialScale: 1,
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const theme = await currentTheme();
  return (
    <html
      lang="en"
      data-theme={theme}
      className={fontVariables}
    >
      <body>
        <ThemeDecor />
        {children}
      </body>
    </html>
  );
}
