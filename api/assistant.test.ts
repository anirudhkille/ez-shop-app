import { beforeEach, describe, expect, it, jest } from "@jest/globals";

jest.mock("expo/fetch", () => ({ fetch: jest.fn() }));
jest.mock("@/api/client", () => ({ API_URL: "http://api.test/api" }));

import { fetch } from "expo/fetch";

import { ASSISTANT_ERROR_MESSAGE, streamShoppingAssistant } from "./assistant";

const fetchMock = jest.mocked(fetch);

function streamingResponse(chunks: string[]) {
  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });

  return { ok: true, status: 200, body } as never;
}

function handlers() {
  return {
    onMeta: jest.fn(),
    onToken: jest.fn(),
    onDone: jest.fn(),
    onError: jest.fn(),
  };
}

beforeEach(() => {
  fetchMock.mockReset();
});

describe("streamShoppingAssistant", () => {
  it("dispatches meta, token and done events", async () => {
    fetchMock.mockResolvedValueOnce(
      streamingResponse([
        'event: meta\ndata: {"products":[{"_id":"p1"}]}\n\n',
        'event: token\ndata: {"text":"Hel',
        'lo"}\n\nevent: done\ndata: {"text":"Hello"}\n\n',
      ])
    );
    const h = handlers();

    await streamShoppingAssistant([{ role: "user", content: "hi" }], h);

    expect(h.onMeta).toHaveBeenCalledWith({ products: [{ _id: "p1" }] });
    expect(h.onToken).toHaveBeenCalledTimes(1);
    expect(h.onToken).toHaveBeenCalledWith({ text: "Hello" });
    expect(h.onDone).toHaveBeenCalledWith({ text: "Hello" });
    expect(h.onError).not.toHaveBeenCalled();
  });

  it("handles CRLF separators and multi-line data fields", async () => {
    fetchMock.mockResolvedValueOnce(
      streamingResponse([': keep-alive\r\nevent: token\r\ndata: {"text":\r\ndata: "Hi"}\r\n\r\n'])
    );
    const h = handlers();

    await streamShoppingAssistant([{ role: "user", content: "hi" }], h);

    expect(h.onToken).toHaveBeenCalledWith({ text: "Hi" });
  });

  it("ignores frames with malformed JSON", async () => {
    fetchMock.mockResolvedValueOnce(streamingResponse(["event: token\ndata: not-json\n\n"]));
    const h = handlers();

    await expect(
      streamShoppingAssistant([{ role: "user", content: "hi" }], h)
    ).resolves.toBeUndefined();

    expect(h.onToken).not.toHaveBeenCalled();
    expect(h.onError).not.toHaveBeenCalled();
  });

  it("throws the server message when the response is not ok", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 503,
      json: async () => ({ message: "The assistant is not configured." }),
    } as never);

    await expect(
      streamShoppingAssistant([{ role: "user", content: "hi" }], handlers())
    ).rejects.toThrow("The assistant is not configured.");
  });

  it("falls back when the error body cannot be parsed", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => {
        throw new Error("invalid json");
      },
    } as never);

    await expect(
      streamShoppingAssistant([{ role: "user", content: "hi" }], handlers())
    ).rejects.toThrow(ASSISTANT_ERROR_MESSAGE);
  });

  it("throws when the response has no body", async () => {
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200, body: null } as never);

    await expect(
      streamShoppingAssistant([{ role: "user", content: "hi" }], handlers())
    ).rejects.toThrow("The assistant is unavailable right now. Please try again.");
  });

  it("turns transport failures into a connection message", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Network request failed"));

    await expect(
      streamShoppingAssistant([{ role: "user", content: "hi" }], handlers())
    ).rejects.toThrow("Could not reach the assistant. Check your connection and try again.");
  });

  it("rethrows aborts unchanged", async () => {
    const abort = Object.assign(new Error("Aborted"), { name: "AbortError" });
    fetchMock.mockRejectedValueOnce(abort);

    await expect(
      streamShoppingAssistant([{ role: "user", content: "hi" }], handlers())
    ).rejects.toBe(abort);
  });
});
