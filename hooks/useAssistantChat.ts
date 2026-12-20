import { useCallback, useEffect, useRef, useState } from "react";

import { ASSISTANT_ERROR_MESSAGE, streamShoppingAssistant } from "@/api/assistant";
import type { TAssistantChatMessage, TAssistantMessage } from "@/types/assistant";

export const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_TURNS = 8;

type TAssistantPatch = (message: TAssistantMessage) => TAssistantMessage;

function createMessageId(): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi && typeof cryptoApi.randomUUID === "function") {
    return cryptoApi.randomUUID();
  }

  return `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "name" in error &&
    (error as { name?: unknown }).name === "AbortError"
  );
}

function buildHistory(
  messages: TAssistantMessage[],
  userTurn: TAssistantChatMessage
): TAssistantChatMessage[] {
  const history = messages
    .filter((message) => !message.error && message.content.trim().length > 0)
    .slice(-MAX_HISTORY_TURNS)
    .map<TAssistantChatMessage>((message) => ({
      role: message.role,
      content: message.content,
    }));

  return [...history, userTurn].slice(-MAX_HISTORY_TURNS);
}

type TUseAssistantStreamOptions = {
  patchAssistant: (id: string, patch: TAssistantPatch) => void;
  failAssistant: (id: string, message: string) => void;
  finishStreaming: () => void;
  getMessages: () => TAssistantMessage[];
};

function useAssistantStream({
  patchAssistant,
  failAssistant,
  finishStreaming,
  getMessages,
}: TUseAssistantStreamOptions) {
  return useCallback(
    async (assistantId: string, requestMessages: TAssistantChatMessage[], signal: AbortSignal) => {
      try {
        await streamShoppingAssistant(requestMessages, {
          signal,
          onMeta: ({ products }) => {
            patchAssistant(assistantId, (current) => ({
              ...current,
              products,
            }));
          },
          onToken: ({ text }) => {
            patchAssistant(assistantId, (current) => ({
              ...current,
              content: current.content + text,
            }));
          },
          onDone: ({ text }) => {
            patchAssistant(assistantId, (current) => ({
              ...current,
              content: text || current.content,
              error: false,
            }));
            finishStreaming();
          },
          onError: ({ message }) => {
            failAssistant(assistantId, message || ASSISTANT_ERROR_MESSAGE);
          },
        });

        if (!signal.aborted) {
          const assistant = getMessages().find((message) => message.id === assistantId);

          if (assistant && !assistant.content.trim() && !assistant.error) {
            failAssistant(assistantId, ASSISTANT_ERROR_MESSAGE);
          }
        }
      } catch (error) {
        if (isAbortError(error)) return;

        failAssistant(
          assistantId,
          error instanceof Error && error.message ? error.message : ASSISTANT_ERROR_MESSAGE
        );
      }
    },
    [failAssistant, finishStreaming, getMessages, patchAssistant]
  );
}

export function useAssistantChat() {
  const [messages, setMessages] = useState<TAssistantMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);

  const messagesRef = useRef<TAssistantMessage[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const activeAssistantIdRef = useRef<string | null>(null);
  const streamingRef = useRef(false);

  const updateMessages = useCallback((next: TAssistantMessage[]) => {
    messagesRef.current = next;
    setMessages(next);
  }, []);

  const finishStreaming = useCallback(() => {
    streamingRef.current = false;
    activeAssistantIdRef.current = null;
    setIsStreaming(false);
  }, []);

  const patchAssistant = useCallback(
    (id: string, patch: TAssistantPatch) => {
      updateMessages(
        messagesRef.current.map((message) => (message.id === id ? patch(message) : message))
      );
    },
    [updateMessages]
  );

  const failAssistant = useCallback(
    (id: string, message: string) => {
      patchAssistant(id, (current) => ({
        ...current,
        content: message,
        error: true,
      }));
      finishStreaming();
    },
    [finishStreaming, patchAssistant]
  );

  const getMessages = useCallback(() => messagesRef.current, []);

  const runStream = useAssistantStream({
    patchAssistant,
    failAssistant,
    finishStreaming,
    getMessages,
  });

  const sendMessage = useCallback(
    async (rawText: string) => {
      const content = rawText.trim().slice(0, MAX_MESSAGE_LENGTH);
      if (!content || streamingRef.current) return;

      const assistantId = createMessageId();
      const userMessage: TAssistantMessage = {
        id: createMessageId(),
        role: "user",
        content,
      };
      const assistantMessage: TAssistantMessage = {
        id: assistantId,
        role: "assistant",
        content: "",
      };
      const requestMessages = buildHistory(messagesRef.current, {
        role: "user",
        content,
      });

      updateMessages([...messagesRef.current, userMessage, assistantMessage]);
      streamingRef.current = true;
      activeAssistantIdRef.current = assistantId;
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        await runStream(assistantId, requestMessages, controller.signal);
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        if (!controller.signal.aborted) finishStreaming();
      }
    },
    [finishStreaming, runStream, updateMessages]
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;

    const activeId = activeAssistantIdRef.current;
    if (activeId) {
      const assistant = messagesRef.current.find((message) => message.id === activeId);

      if (assistant && !assistant.content.trim() && (assistant.products?.length ?? 0) === 0) {
        updateMessages(messagesRef.current.filter((message) => message.id !== activeId));
      }
    }

    finishStreaming();
  }, [finishStreaming, updateMessages]);

  const clear = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    updateMessages([]);
    finishStreaming();
  }, [finishStreaming, updateMessages]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      abortRef.current = null;
    };
  }, []);

  return { messages, isStreaming, sendMessage, stop, clear };
}
