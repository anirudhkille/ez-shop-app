import AsyncStorage from "@react-native-async-storage/async-storage";

import type { AssistantMessage } from "@/types/assistant";

const STORAGE_KEY = "assistant-chat-history-v1";

/** Old turns are useless to the assistant, so the stored tail stays bounded. */
export const MAX_PERSISTED_MESSAGES = 40;

function isMessage(value: unknown): value is AssistantMessage {
  if (typeof value !== "object" || value === null) return false;

  const entry = value as Record<string, unknown>;

  return (
    typeof entry.id === "string" &&
    (entry.role === "user" || entry.role === "assistant") &&
    typeof entry.content === "string" &&
    (entry.products === undefined || Array.isArray(entry.products)) &&
    (entry.error === undefined || typeof entry.error === "boolean")
  );
}

/** Storage is untrusted input: drop anything that is not a chat message. */
export function sanitizeHistory(value: unknown): AssistantMessage[] {
  if (!Array.isArray(value)) return [];

  return value.filter(isMessage).slice(-MAX_PERSISTED_MESSAGES);
}

export async function loadAssistantHistory(): Promise<AssistantMessage[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? sanitizeHistory(JSON.parse(raw)) : [];
  } catch {
    // A corrupt entry or an unavailable store must not block the chat.
    return [];
  }
}

export async function saveAssistantHistory(messages: AssistantMessage[]): Promise<void> {
  try {
    await AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(messages.slice(-MAX_PERSISTED_MESSAGES))
    );
  } catch {
    // Persistence is best-effort.
  }
}

export async function clearAssistantHistory(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
  } catch {
    // Persistence is best-effort.
  }
}
