import { useState } from "react";
import { Image } from "expo-image";
import { StyleSheet, TouchableOpacity, View } from "react-native";

import { MessageCircleIcon, TriangleAlertIcon } from "@/assets/icons/assistant-icons";
import { PackageIcon } from "@/assets/icons/package-icon";
import Badge from "@/components/ui/badge";
import Text from "@/components/ui/text";
import { colors, radius } from "@/constant/color";
import { formatPrice } from "@/lib/format";
import type { AssistantMessage, AssistantProduct } from "@/types/assistant";

type AssistantMessageProps = {
  message: AssistantMessage;
  isPending?: boolean;
  onProductPress: (product: AssistantProduct) => void;
};

type AssistantProductCardProps = {
  product: AssistantProduct;
  onPress: () => void;
};

function AssistantProductCard({ product, onPress }: AssistantProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  const hasDiscount =
    Boolean(product.discountPrice) &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price;
  const price = hasDiscount ? (product.discountPrice as number) : product.price;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={`View ${product.name}, ${formatPrice(price)}`}
      style={styles.productCard}
    >
      <View style={styles.productImage}>
        {product.image && !imageFailed ? (
          <Image
            source={product.image}
            style={StyleSheet.absoluteFill}
            contentFit="contain"
            transition={200}
            cachePolicy="memory-disk"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <PackageIcon color={colors.borderStrong} size={22} />
        )}
      </View>

      <View style={styles.productInfo}>
        <View style={styles.productTitleRow}>
          <Text
            size={13}
            weight="700"
            variant="display"
            numberOfLines={1}
            style={styles.productName}
          >
            {product.name}
          </Text>
          {product.tag ? <Badge label={product.tag} tone="brand" variant="solid" /> : null}
        </View>

        {product.category ? (
          <Text size={11} color="muted" numberOfLines={1}>
            {product.category}
          </Text>
        ) : null}

        <View style={styles.productMeta}>
          <Text size={13} weight="700" variant="display" style={styles.productPrice}>
            {formatPrice(price)}
          </Text>
          {hasDiscount ? (
            <Text size={11} color="subtle" style={styles.originalPrice}>
              {formatPrice(product.price)}
            </Text>
          ) : null}
          <Text size={11} color="warning">
            ★ {(product.rating ?? 0).toFixed(1)} ({product.reviewsCount ?? 0})
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function TypingIndicator() {
  return (
    <View style={styles.typing} accessible accessibilityLabel="Assistant is typing">
      <View style={[styles.dot, styles.dotStrong]} />
      <View style={[styles.dot, styles.dotMedium]} />
      <View style={[styles.dot, styles.dotSoft]} />
    </View>
  );
}

export function AssistantMessageBubble({
  message,
  isPending = false,
  onProductPress,
}: AssistantMessageProps) {
  if (message.role === "user") {
    return (
      <View style={styles.userRow}>
        <View style={styles.userBubble}>
          <Text size={14} style={styles.userText}>
            {message.content}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.assistantRow}>
      <View style={[styles.avatar, message.error && styles.avatarError]}>
        {message.error ? (
          <TriangleAlertIcon color={colors.warning} size={14} />
        ) : (
          <MessageCircleIcon color={colors.foreground} size={14} />
        )}
      </View>

      <View style={styles.assistantContent}>
        {message.content ? (
          <View style={[styles.bubble, message.error && styles.errorBubble]}>
            <Text size={14} style={styles.messageText} accessibilityLiveRegion="polite">
              {message.content}
            </Text>
          </View>
        ) : !message.error && isPending ? (
          <TypingIndicator />
        ) : null}

        {message.products && message.products.length > 0 ? (
          <View style={styles.products}>
            {message.products.map((product) => (
              <AssistantProductCard
                key={product._id}
                product={product}
                onPress={() => onProductPress(product)}
              />
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  userRow: {
    alignItems: "flex-end",
  },
  userBubble: {
    maxWidth: "85%",
    backgroundColor: colors.foreground,
    borderRadius: 20,
    borderBottomRightRadius: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  userText: {
    color: colors.background,
    lineHeight: 20,
  },
  assistantRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  avatarError: {
    backgroundColor: "rgba(180,83,9,0.12)",
  },
  assistantContent: {
    flex: 1,
    minWidth: 0,
    gap: 8,
  },
  bubble: {
    borderRadius: 20,
    borderTopLeftRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  errorBubble: {
    borderColor: "rgba(180,83,9,0.3)",
    backgroundColor: "rgba(180,83,9,0.10)",
  },
  messageText: {
    lineHeight: 20,
  },
  typing: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 20,
    borderTopLeftRadius: 6,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.subtle,
  },
  dotStrong: {
    opacity: 0.9,
  },
  dotMedium: {
    opacity: 0.6,
  },
  dotSoft: {
    opacity: 0.3,
  },
  products: {
    gap: 8,
  },
  productCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    padding: 8,
  },
  productImage: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: colors.surfaceRaised,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    flexShrink: 0,
  },
  productInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  productTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  productName: {
    flex: 1,
    letterSpacing: 0.3,
  },
  productMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 8,
    rowGap: 2,
  },
  productPrice: {
    letterSpacing: 0.3,
  },
  originalPrice: {
    textDecorationLine: "line-through",
  },
});
