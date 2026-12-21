import { fetch } from "expo/fetch";

import { API_URL } from "@/api/client";
import type {
  AssistantChatMessage,
  AssistantDoneEvent,
  AssistantErrorEvent,
  AssistantMetaEvent,
  AssistantStreamHandlers,
  AssistantTokenEvent,
} from "@/types/assistant";

export const ASSISTANT_ERROR_MESSAGE = "Something went wrong. Please try again.";

type ErrorEnvelope = {
  message?: string;
  data?: { code?: string };
};

type AssistantFrame = {
  event: string;
  data: string;
};

function parseFrame(frame: string): AssistantFrame | null {
  let event = "message";
  const dataLines: string[] = [];

  for (const line of frame.split(/\r?\n/)) {
    if (!line || line.startsWith(":")) continue;

    const separator = line.indexOf(":");
    const field = separator === -1 ? line : line.slice(0, separator);
    let value = separator === -1 ? "" : line.slice(separator + 1);

    if (value.startsWith(" ")) value = value.slice(1);

    if (field === "event") {
      event = value;
    } else if (field === "data") {
      dataLines.push(value);
    }
  }

  return dataLines.length > 0 ? { event, data: dataLines.join("\n") } : null;
}

function dispatchFrame(frame: AssistantFrame, handlers: AssistantStreamHandlers) {
  let payload: unknown;

  try {
    payload = JSON.parse(frame.data);
  } catch {
    return;
  }

  switch (frame.event) {
    case "meta":
      handlers.onMeta?.(payload as AssistantMetaEvent);
      break;
    case "token":
      handlers.onToken?.(payload as AssistantTokenEvent);
      break;
    case "done":
      handlers.onDone?.(payload as AssistantDoneEvent);
      break;
    case "error":
      handlers.onError?.(payload as AssistantErrorEvent);
      break;
    default:
      break;
  }
}

function processFrame(frame: string, handlers: AssistantStreamHandlers) {
  if (!frame.trim()) return;

  const parsed = parseFrame(frame);
  if (parsed) dispatchFrame(parsed, handlers);
}

async function readErrorMessage(response: Awaited<ReturnType<typeof fetch>>): Promise<string> {
  try {
    const envelope = (await response.json()) as ErrorEnvelope;
    return envelope.message || ASSISTANT_ERROR_MESSAGE;
  } catch {
    return ASSISTANT_ERROR_MESSAGE;
  }
}

export async function streamShoppingAssistant(
  messages: AssistantChatMessage[],
  handlers: AssistantStreamHandlers
): Promise<void> {
  const response = await fetch(`${API_URL}/ai/shopping-assistant`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
    signal: handlers.signal,
  }).catch((error: unknown) => {
    if (error instanceof Error && error.name === "AbortError") throw error;
    throw new Error("Could not reach the assistant. Check your connection and try again.");
  });

  if (!response.ok) {
    throw new Error(await readErrorMessage(response));
  }

  if (!response.body) {
    throw new Error("The assistant is unavailable right now. Please try again.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      // oxlint-disable-next-line eslint/no-await-in-loop -- SSE chunks must be processed in order.
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const frames = buffer.split(/\r?\n\r?\n/);
      buffer = frames.pop() ?? "";

      for (const frame of frames) processFrame(frame, handlers);
    }

    buffer += decoder.decode();
    processFrame(buffer, handlers);
  } finally {
    reader.releaseLock();
  }
}
