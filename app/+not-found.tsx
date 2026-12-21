import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Button from "@/components/ui/button";
import Text from "@/components/ui/text";
import { colors } from "@/constant/color";

export default function NotFound() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.content}>
        <Text size={64} weight="700" variant="display" style={styles.code}>
          404
        </Text>
        <Text size={18} weight="600">
          Page not found
        </Text>
        <Text size={14} color="muted" align="center">
          The page you are looking for does not exist or has moved.
        </Text>
        <Button text="Back to home" onPress={() => router.replace("/")} style={styles.action} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 32,
  },
  code: {
    letterSpacing: 2,
    lineHeight: 68,
  },
  action: {
    marginTop: 12,
    alignSelf: "stretch",
    maxWidth: 240,
  },
});
