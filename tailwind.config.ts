import type { Config } from "tailwindcss";

// Retro (Tecmo Super Bowl / 8-bit NES) design tokens.
// Later feature agents should build UI out of these tokens rather than
// introducing ad-hoc colors — keep the palette limited and saturated.
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // Every color is a CSS variable (RGB channels) so a theme can swap
        // the whole palette — see src/lib/themes.ts and globals.css. The
        // names are roles from the original gridiron theme: "field" is the
        // background family, "retro-yellow" the main accent, and so on.
        field: {
          DEFAULT: "rgb(var(--c-field) / <alpha-value>)", // app background
          dark: "rgb(var(--c-field-dark) / <alpha-value>)", // nav/header, deep panels
          light: "rgb(var(--c-field-light) / <alpha-value>)", // cards/panels
        },
        retro: {
          red: "rgb(var(--c-red) / <alpha-value>)", // errors, danger
          blue: "rgb(var(--c-blue) / <alpha-value>)",
          yellow: "rgb(var(--c-yellow) / <alpha-value>)", // primary accent
          green: "rgb(var(--c-green) / <alpha-value>)", // "you", success
          offwhite: "rgb(var(--c-offwhite) / <alpha-value>)", // body text
        },
      },
      fontFamily: {
        // Theme-controlled (see globals.css). "pixel" is the display face,
        // "mono" the body face; the default theme uses Press Start 2P + VT323.
        pixel: ["var(--font-display)"],
        mono: ["var(--font-body)"],
      },
      borderRadius: {
        none: "0px",
        DEFAULT: "0px",
      },
      borderWidth: {
        DEFAULT: "4px",
        thick: "4px",
        thin: "2px",
      },
      boxShadow: {
        pixel: "4px 4px 0 0 rgb(var(--c-shadow))",
        "pixel-sm": "2px 2px 0 0 rgb(var(--c-shadow))",
      },
    },
  },
  plugins: [],
};

export default config;
