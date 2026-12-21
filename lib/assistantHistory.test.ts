import { beforeEach, describe, expect, it, jest } from "@jest/globals";

jest.mock("@react-native-async-storage/async-storage", () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  },
}));

import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  MAX_PERSISTED_MESSAGES,
  clearAssistantHistory,
  loadAssistantHistory,
  sanitizeHistory,
  saveAssistantHistory,
} from "./assistantHistory";

const storage = jest.mocked(AsyncStorage);

const userMessage = (id: string) => ({ id, role: "user" as const, content: id });

beforeEach(() => {
  jest.clearAllMocks();
});

describe("sanitizeHistory", () => {
  it("returns an empty array for non-array input", () => {
    expect(sanitizeHistory(null)).toEqual([]);
    expect(sanitizeHistory({})).toEqual([]);
    expect(sanitizeHistory("nope")).toEqual([]);
  });

  it("drops malformed entries", () => {
    expect(
      sanitizeHistory([
        userMessage("keep"),
        { id: 1, role: "user", content: "bad id" },
        { id: "x", role: "system", content: "bad role" },
        { id: "y", role: "assistant" },
        null,
        "string",
      ])
    ).toEqual([userMessage("keep")]);
  });

  it("keeps the newest messages within the cap", () => {
    const entries = Array.from({ length: MAX_PERSISTED_MESSAGES + 5 }, (_, index) =>
      userMessage(`m${index}`)
    );

    const result = sanitizeHistory(entries);

    expect(result).toHaveLength(MAX_PERSISTED_MESSAGES);
    expect(result[0]).toEqual(userMessage("m5"));
    expect(result[result.length - 1]).toEqual(userMessage(`m${MAX_PERSISTED_MESSAGES + 4}`));
  });
});

describe("assistant history storage", () => {
  it("saves only the newest messages", async () => {
    const entries = Array.from({ length: MAX_PERSISTED_MESSAGES + 3 }, (_, index) =>
      userMessage(`m${index}`)
    );

    await saveAssistantHistory(entries);

    expect(storage.setItem).toHaveBeenCalledTimes(1);
    const [key, raw] = storage.setItem.mock.calls[0];
    expect(key).toBe("assistant-chat-history-v1");
    expect(JSON.parse(raw)).toHaveLength(MAX_PERSISTED_MESSAGES);
  });

  it("loads and sanitizes stored JSON", async () => {
    storage.getItem.mockResolvedValueOnce(JSON.stringify([userMessage("a"), { id: "bad" }]));

    await expect(loadAssistantHistory()).resolves.toEqual([userMessage("a")]);
  });

  it("returns an empty history for corrupt JSON or storage errors", async () => {
    storage.getItem.mockResolvedValueOnce("{not json");
    await expect(loadAssistantHistory()).resolves.toEqual([]);

    storage.getItem.mockRejectedValueOnce(new Error("unavailable"));
    await expect(loadAssistantHistory()).resolves.toEqual([]);
  });

  it("clears the stored key", async () => {
    await clearAssistantHistory();
    expect(storage.removeItem).toHaveBeenCalledWith("assistant-chat-history-v1");
  });
});
