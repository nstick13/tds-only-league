import type { Metadata, Viewport } from "next";
import {
  Cabin_Sketch,
  Old_Standard_TT,
  Patrick_Hand,
  Playfair_Display,
  Press_Start_2P,
  UnifrakturMaguntia,
  VT323,
} from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { THEME_COOKIE, resolveTheme } from "@/lib/themes";
import { ThemeDecor } from "@/components/theme/ThemeDecor";

// Retro font pairing for the whole app:
// - Press Start 2P: headings, labels, scores (blocky 8-bit display type)
// - VT323: body / dense text (readable monospace with a retro-terminal feel)
const pressStart2P = Press_Start_2P({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-press-start",
  display: "swap",
});

const vt323 = VT323({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-vt323",
  display: "swap",
});

// Theme fonts. Not preloaded: only the chosen theme's faces get downloaded.
// Chalkboard
const cabinSketch = Cabin_Sketch({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-cabin-sketch",
  display: "swap",
  preload: false,
});
const patrickHand = Patrick_Hand({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-patrick-hand",
  display: "swap",
  preload: false,
});
// Box Score
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["700", "900"],
  variable: "--font-playfair",
  display: "swap",
  preload: false,
});
const oldStandard = Old_Standard_TT({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-old-standard",
  display: "swap",
  preload: false,
});

const blackletter = UnifrakturMaguntia({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-blackletter",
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
};

async function currentTheme(): Promise<string> {
  const store = await cookies();
  return resolveTheme(store.get(THEME_COOKIE)?.value);
}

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
