export const colors = {
  background: "#0D0D0D",
  surface: "#141414",
  surfaceRaised: "#1A1A1A",

  border: "#262626",
  borderStrong: "#383838",

  foreground: "#F4F4F4",
  muted: "#8C8C8C",
  subtle: "#575757",

  brand: "#FFFFFF",
  brandGlow: "#E5E5E5",

  destructive: "#E5484D",
  success: "#30A46C",
  warning: "#F5A524",
} as const;

export const tagBadge: Record<string, { bg: string; fg: string }> = {
  New: { bg: colors.brand, fg: "#0D0D0D" },
  Hot: { bg: "#D30005", fg: "#FFFFFF" },
  Sale: { bg: "#D30005", fg: "#FFFFFF" },
  Limited: { bg: colors.surfaceRaised, fg: colors.foreground },
  "Best Seller": { bg: colors.brand, fg: "#0D0D0D" },
};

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
