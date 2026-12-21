import { CircleCheckIcon } from "@/assets/icons/circle-check-icon";
import { CircleXIcon } from "@/assets/icons/circle-x-icon";
import Text from "@/components/ui/text";
import { colors, radius } from "@/constant/color";
import { View } from "react-native";
import { BaseToastProps } from "react-native-toast-message";

function buildToast(name: string, accent: string, Icon: typeof CircleCheckIcon) {
  function Toast({ text1, text2 }: BaseToastProps) {
    return (
      <View
        style={{
          width: "90%",
          maxWidth: 400,
          minHeight: 56,
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderWidth: 1,
          gap: 12,
          borderRadius: radius.md,
          paddingHorizontal: 16,
          paddingVertical: 14,
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <Icon color={accent} size={20} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text size={14} weight="500">
            {text1}
          </Text>
          {text2 ? (
            <Text size={12} color="muted">
              {text2}
            </Text>
          ) : null}
        </View>
      </View>
    );
  }

  Toast.displayName = `${name}Toast`;
  return Toast;
}

export const toastConfig = {
  success: buildToast("Success", colors.success, CircleCheckIcon),
  error: buildToast("Error", colors.destructive, CircleXIcon),
};
