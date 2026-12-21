import { useCallback, useRef, useState, type ComponentRef } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  ArrowUpIcon,
  MessageCircleIcon,
  StopIcon,
  TrashIcon,
  XIcon,
} from "@/assets/icons/assistant-icons";
import Text from "@/components/ui/text";
import { colors, fonts, radius } from "@/constant/color";
import { MAX_MESSAGE_LENGTH, useAssistantChat } from "@/hooks/useAssistantChat";
import type { AssistantProduct } from "@/types/assistant";

import { AssistantMessageBubble } from "./assistant-message";

type ShoppingAssistantProps = {
  bottomOffset: number;
};

const SUGGESTED_PROMPTS = [
  "Find running shoes under ₹5,000",
  "What's good for a wedding?",
  "Do you have size 9 in stock?",
  "What is your return policy?",
];

export default function ShoppingAssistant({ bottomOffset }: ShoppingAssistantProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const { messages, isStreaming, sendMessage, stop, clear } = useAssistantChat();

  const canSend = input.trim().length > 0 && !isStreaming;

  const handleSubmit = useCallback(() => {
    const text = input.trim();
    if (!text || isStreaming) return;

    setInput("");
    void sendMessage(text);
  }, [input, isStreaming, sendMessage]);

  const handlePrompt = useCallback(
    (prompt: string) => {
      if (isStreaming) return;
      void sendMessage(prompt);
    },
    [isStreaming, sendMessage]
  );

  const handleClear = useCallback(() => {
    clear();
    setInput("");
  }, [clear]);

  const handleClose = useCallback(() => {
    setOpen(false);
  }, []);

  const handleProductPress = useCallback(
    (product: AssistantProduct) => {
      setOpen(false);
      router.push(`/product/${product.slug}/${product._id}`);
    },
    [router]
  );

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      {!open ? (
        <TouchableOpacity
          onPress={() => setOpen(true)}
          activeOpacity={0.8}
          style={[styles.launcher, { bottom: bottomOffset }]}
          accessibilityRole="button"
          accessibilityLabel="Open AI shopping assistant"
        >
          <MessageCircleIcon color={colors.background} size={24} />
        </TouchableOpacity>
      ) : null}

      <Modal
        visible={open}
        animationType="slide"
        presentationStyle="fullScreen"
        statusBarTranslucent
        onRequestClose={handleClose}
      >
        <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === "ios" ? "padding" : "height"}
          >
            <View style={styles.header}>
              <View style={styles.headerIcon}>
                <MessageCircleIcon color={colors.foreground} size={18} />
              </View>

              <View style={styles.headerText}>
                <Text
                  size={16}
                  weight="700"
                  variant="display"
                  numberOfLines={1}
                  style={styles.headerTitle}
                >
                  EZ Shop Assistant
                </Text>
                <Text size={11} color="muted" numberOfLines={1}>
                  Product help in seconds
                </Text>
              </View>

              <View style={styles.headerActions}>
                {messages.length > 0 ? (
                  <TouchableOpacity
                    onPress={handleClear}
                    style={styles.iconButton}
                    accessibilityRole="button"
                    accessibilityLabel="Clear chat"
                  >
                    <TrashIcon color={colors.foreground} size={18} />
                  </TouchableOpacity>
                ) : null}

                <TouchableOpacity
                  onPress={handleClose}
                  style={styles.iconButton}
                  accessibilityRole="button"
                  accessibilityLabel="Close assistant"
                >
                  <XIcon color={colors.foreground} size={19} />
                </TouchableOpacity>
              </View>
            </View>

            <ScrollView
              ref={scrollRef}
              style={styles.flex}
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              onContentSizeChange={() => {
                // Only follow new content; on the empty state this would
                // scroll the heading under the header when the keyboard opens.
                if (messages.length > 0) {
                  scrollRef.current?.scrollToEnd({ animated: true });
                }
              }}
            >
              {messages.length === 0 ? (
                <View style={styles.empty}>
                  <View style={styles.emptyIcon}>
                    <MessageCircleIcon color={colors.foreground} size={26} />
                  </View>
                  <Text
                    size={22}
                    weight="700"
                    variant="display"
                    align="center"
                    style={styles.emptyTitle}
                  >
                    How can I help?
                  </Text>
                  <Text size={14} color="muted" align="center" style={styles.emptyBody}>
                    Ask about products, sizes, styles, or store policies.
                  </Text>

                  <View style={styles.prompts}>
                    {SUGGESTED_PROMPTS.map((prompt) => (
                      <TouchableOpacity
                        key={prompt}
                        onPress={() => handlePrompt(prompt)}
                        disabled={isStreaming}
                        activeOpacity={0.75}
                        style={[styles.prompt, isStreaming && styles.promptDisabled]}
                        accessibilityRole="button"
                        accessibilityLabel={prompt}
                      >
                        <Text size={14} color="muted" style={styles.promptText}>
                          {prompt}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              ) : (
                <View style={styles.messages}>
                  {messages.map((message, index) => (
                    <AssistantMessageBubble
                      key={message.id}
                      message={message}
                      isPending={isStreaming && index === messages.length - 1}
                      onProductPress={handleProductPress}
                    />
                  ))}
                </View>
              )}
            </ScrollView>

            <View style={styles.composer}>
              <View style={styles.inputRow}>
                <TextInput
                  value={input}
                  onChangeText={setInput}
                  placeholder="Ask about products…"
                  placeholderTextColor={colors.subtle}
                  multiline
                  maxLength={MAX_MESSAGE_LENGTH}
                  style={styles.input}
                  accessibilityLabel="Message the shopping assistant"
                  textAlignVertical="top"
                />

                {isStreaming ? (
                  <TouchableOpacity
                    onPress={stop}
                    style={[styles.sendButton, styles.stopButton]}
                    accessibilityRole="button"
                    accessibilityLabel="Stop response"
                  >
                    <StopIcon color={colors.foreground} size={14} />
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={!canSend}
                    activeOpacity={0.8}
                    style={[styles.sendButton, !canSend && styles.sendButtonDisabled]}
                    accessibilityRole="button"
                    accessibilityLabel="Send message"
                    accessibilityState={{ disabled: !canSend }}
                  >
                    <ArrowUpIcon color={canSend ? colors.background : colors.subtle} size={18} />
                  </TouchableOpacity>
                )}
              </View>

              <Text size={11} color="subtle" align="center" style={styles.disclaimer}>
                AI responses may be inaccurate. Check product details before buying.
              </Text>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  launcher: {
    position: "absolute",
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.foreground,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: colors.background,
  },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  headerTitle: {
    letterSpacing: 0.6,
    lineHeight: 20,
    textTransform: "uppercase",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
  },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  emptyTitle: {
    letterSpacing: 0.6,
    lineHeight: 26,
    textTransform: "uppercase",
  },
  emptyBody: {
    marginTop: 4,
    lineHeight: 20,
    maxWidth: 260,
  },
  prompts: {
    width: "100%",
    gap: 8,
    marginTop: 20,
  },
  prompt: {
    minHeight: 44,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  promptDisabled: {
    opacity: 0.5,
  },
  promptText: {
    lineHeight: 20,
  },
  messages: {
    gap: 16,
  },
  composer: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: colors.background,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    padding: 6,
    paddingLeft: 14,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 112,
    paddingTop: 10,
    paddingBottom: 10,
    paddingHorizontal: 0,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
    color: colors.foreground,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.foreground,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  sendButtonDisabled: {
    backgroundColor: colors.surfaceRaised,
  },
  stopButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  disclaimer: {
    marginTop: 6,
    lineHeight: 15,
  },
});
