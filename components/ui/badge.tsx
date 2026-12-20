import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";

import { colors } from "@/constant/color";
import Text from "@/components/ui/text";

export type BadgeTone = "brand" | "success" | "danger" | "warning" | "info" | "neutral";

interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  /**
   * `soft` tints the surface with the tone (status chips), `solid` fills it
   * (promotional product tags). Shape and type are identical either way - it
   * was the mismatched radii and one-off colours that made these look random.
   */
  variant?: "solid" | "soft";
  style?: ViewStyle;
}

const solid: Record<BadgeTone, string> = {
  brand: colors.brand,
  success: colors.success,
  danger: colors.destructive,
  warning: colors.warning,
  info: "#3B82F6",
  neutral: colors.borderStrong,
};

const soft: Record<BadgeTone, { bg: string; fg: string }> = {
  brand: { bg: colors.surfaceRaised, fg: colors.foreground },
  success: { bg: "rgba(0,125,72,0.10)", fg: colors.success },
  danger: { bg: "rgba(211,0,5,0.10)", fg: colors.destructive },
  warning: { bg: "rgba(180,83,9,0.12)", fg: colors.warning },
  info: { bg: "rgba(17,81,255,0.10)", fg: "#1151FF" },
  neutral: { bg: colors.surfaceRaised, fg: colors.muted },
};

/** Text colours that stay legible on the saturated fills above. */
const onSolid: Record<BadgeTone, string> = {
  brand: "#FFFFFF",
  success: "#FFFFFF",
  danger: "#FFFFFF",
  warning: "#FFFFFF",
  info: "#FFFFFF",
  neutral: colors.foreground,
};

export default function Badge({ label, tone = "neutral", variant = "solid", style }: BadgeProps) {
  const isSoft = variant === "soft";

  return (
    <View style={[styles.badge, { backgroundColor: isSoft ? soft[tone].bg : solid[tone] }, style]}>
      <Text
        size={10}
        weight="700"
        variant="display"
        style={{
          color: isSoft ? soft[tone].fg : onSolid[tone],
          letterSpacing: 0.9,
          lineHeight: 13,
          textTransform: "uppercase",
        }}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    height: 21,
    paddingHorizontal: 8,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
});
