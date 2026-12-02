/**
 * Light design tokens, aligned with the admin app and DESIGN.md: white canvas,
 * ink text, a single soft-cloud neutral surface, hairline borders, and one
 * black CTA colour. Semantic accents are reserved for pricing and status.
 */
export const colors = {
  background: "#FFFFFF",
  surface: "#F5F5F5",
  surfaceRaised: "#EDEDED",

  border: "#E5E5E5",
  borderStrong: "#CACACB",

  foreground: "#111111",
  muted: "#707072",
  subtle: "#9E9EA0",

  brand: "#111111",
  brandGlow: "#39393B",

  destructive: "#D30005",
  success: "#007D48",
  warning: "#B45309",
} as const;

// Font substitutes for the monochrome design system: Barlow Condensed (display,
// close to Jost/Futura) + Outfit (body, close to Inter). Proprietary fonts
// are not used.
export const fonts = {
  display: "BarlowCondensed_700Bold",
  displaySemiBold: "BarlowCondensed_600SemiBold",
  /**
   * One registered family per weight, because React Native on Android cannot
   * synthesise a custom family at an arbitrary `fontWeight` — asking for
   * weight 700 on "Outfit" quietly fell back to Roboto, which is why headings
   * and labels looked like a different app on device.
   */
  body: "Outfit_400Regular",
  bodyMedium: "Outfit_500Medium",
  bodySemiBold: "Outfit_600SemiBold",
  bodyBold: "Outfit_700Bold",
} as const;

export const radius = {
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;
