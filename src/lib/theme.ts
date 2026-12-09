"use client"

import { createTheme, type MantineColorsTuple } from "@mantine/core"

/**
 * PathAbroad: bright and optimistic.
 * Royal blue leads, sunny yellow is the accent, white carries the page.
 */
const royal: MantineColorsTuple = ["#eef1ff", "#dde2fb", "#b7c1f5", "#8f9df0", "#6e80eb", "#5a6ee9", "#4f64e8", "#4054cf", "#3749ba", "#2747f5"]
/** Shade 9 is the light-variant text colour, so it is dark enough to pass AA on the shade-1 tint. */
const sunny: MantineColorsTuple = ["#fff9e6", "#fff1cc", "#ffe39b", "#ffd465", "#ffc83d", "#ffc124", "#ffbd15", "#e3a700", "#ca9400", "#7A5812"]

export const theme = createTheme({
  primaryColor: "royal",
  primaryShade: { light: 6, dark: 7 },
  colors: { royal, sunny },
  fontFamily: "var(--font-outfit), ui-sans-serif, system-ui, sans-serif",
  headings: {
    fontFamily: "var(--font-outfit), ui-sans-serif, system-ui, sans-serif",
    fontWeight: "600",
    textWrap: "balance",
    sizes: {
      h1: { fontSize: "clamp(2.4rem, 1.4rem + 3.4vw, 4.2rem)", lineHeight: "1.05" },
      h2: { fontSize: "clamp(1.8rem, 1.3rem + 1.8vw, 2.8rem)", lineHeight: "1.15" },
      h3: { fontSize: "1.4rem", lineHeight: "1.25" },
    },
  },
  defaultRadius: "md",
  radius: { md: "0.75rem", lg: "1.25rem", xl: "1.75rem" },
  autoContrast: true,
  luminanceThreshold: 0.4,
  other: { maxWidth: 1200 },
})
