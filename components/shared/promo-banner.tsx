import React from "react";
import { View, StyleSheet, TouchableOpacity, useWindowDimensions } from "react-native";
import { Image } from "expo-image";

import Text from "@/components/ui/text";
import Badge from "@/components/ui/badge";
import { colors, radius } from "@/constant/color";
import { displaySize } from "@/lib/responsive";

type PromoBannerProps = {
  onPress?: () => void;
};

/**
 * Home hero.
 *
 * The copy used to run out past the scrim and land on top of the product
 * photography, which is why the body text was unreadable against the shoes.
 * A flat ink scrim keeps the text column legible without decorative effects,
 * and the block is shorter so it no longer dominates the feed before the
 * first shelf of products.
 */
export default function PromoBanner({ onPress }: PromoBannerProps) {
  const { width } = useWindowDimensions();

  return (
    <TouchableOpacity
      style={styles.wrap}
      activeOpacity={0.9}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Limited edition drop. Shop the collection."
    >
      <Image
        source={require("@/assets/images/promo-banner.webp")}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={250}
        cachePolicy="memory-disk"
      />

      <View style={styles.scrim} />

      <View style={styles.content}>
        <Badge label="Limited edition drop" tone="brand" variant="soft" />

        <Text size={displaySize(32, width)} weight="700" variant="display" style={styles.title}>
          THE APEX COLLECTION
        </Text>

        <Text size={13} color="muted" style={styles.body}>
          500 pairs, worldwide. Performance engineering, exclusive colourways.
        </Text>

        <View style={styles.cta}>
          <Text size={14} weight="700" variant="display" style={styles.ctaText}>
            Shop the drop
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrap: {
    height: 232,
    borderRadius: radius.lg,
    overflow: "hidden",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: "center",
  },
  scrim: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "rgba(11,11,11,0.62)",
  },
  content: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 8,
    maxWidth: 232,
  },
  title: {
    color: "#FFFFFF",
    lineHeight: 31,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  body: {
    color: "#D4D4D4",
    lineHeight: 18,
  },
  cta: {
    alignSelf: "flex-start",
    borderRadius: radius.pill,
    backgroundColor: colors.brand,
    paddingHorizontal: 16,
    paddingVertical: 11,
    marginTop: 4,
  },
  ctaText: {
    color: "#FFFFFF",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
});
