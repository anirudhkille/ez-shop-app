import { beforeEach, describe, expect, it, jest } from "@jest/globals";

jest.mock("expo-constants", () => ({
  __esModule: true,
  default: { expoConfig: {} },
}));
jest.mock("@/store/auth", () => ({ useAuthStore: { getState: jest.fn() } }));

import { useAuthStore } from "@/store/auth";

import { ApiAuthError, ApiNetworkError, apiClient } from "./client";

const setSessionMock = jest.fn<(session: { token: string; refreshToken?: string }) => void>();

const mockState = {
  token: "",
  refreshToken: "refresh-1",
  setSession: setSessionMock,
  clearAuth: jest.fn(),
};

const fetchMock = jest.fn<typeof fetch>();

function jsonResponse(status: number, body: unknown) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(body),
  } as Response;
}

function emptyResponse(status: number) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => "",
  } as Response;
}

function authorizationOf(call: number): string | null {
  const init = fetchMock.mock.calls[call]?.[1] as RequestInit | undefined;
  return new Headers(init?.headers).get("Authorization");
}

beforeEach(() => {
  jest.clearAllMocks();
  mockState.token = "";
  mockState.refreshToken = "refresh-1";
  setSessionMock.mockImplementation((session: { token: string; refreshToken?: string }) => {
    mockState.token = session.token;
    if (session.refreshToken) mockState.refreshToken = session.refreshToken;
  });
  jest.mocked(useAuthStore.getState).mockImplementation(() => mockState as never);
  (globalThis as { fetch: unknown }).fetch = fetchMock;
  fetchMock.mockReset();
});

describe("apiClient", () => {
  it("parses a successful JSON response", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(200, { success: true, data: { name: "Anirudh" } })
    );

    const data = await apiClient<{ data: { name: string } }>("/user/profile", {
      token: "access-1",
    });

    expect(data).toEqual({ success: true, data: { name: "Anirudh" } });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(authorizationOf(0)).toBe("Bearer access-1");
  });

  it("returns null for responses without a JSON body", async () => {
    fetchMock.mockResolvedValueOnce(emptyResponse(204));

    await expect(apiClient("/cart/item")).resolves.toBeNull();
  });

  it("refreshes once on a 401 and replays the request", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(401, { message: "expired" }))
      .mockResolvedValueOnce(
        jsonResponse(200, {
          success: true,
          data: { token: "access-2", refreshToken: "refresh-2" },
        })
      )
      .mockResolvedValueOnce(jsonResponse(200, { success: true, data: { ok: true } }));

    await expect(apiClient("/cart", { token: "access-1" })).resolves.toEqual({
      success: true,
      data: { ok: true },
    });

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(authorizationOf(2)).toBe("Bearer access-2");
    expect(mockState.setSession).toHaveBeenCalledWith({
      token: "access-2",
      refreshToken: "refresh-2",
    });
  });

  it("shares one refresh between parallel 401s", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(401, { message: "expired" }))
      .mockResolvedValueOnce(jsonResponse(401, { message: "expired" }))
      .mockResolvedValueOnce(
        jsonResponse(200, {
          success: true,
          data: { token: "access-2", refreshToken: "refresh-2" },
        })
      )
      .mockResolvedValueOnce(jsonResponse(200, { success: true, data: { a: 1 } }))
      .mockResolvedValueOnce(jsonResponse(200, { success: true, data: { b: 2 } }));

    const [first, second] = await Promise.all([
      apiClient("/cart", { token: "access-1" }),
      apiClient("/wishlist", { token: "access-1" }),
    ]);

    expect(first).toEqual({ success: true, data: { a: 1 } });
    expect(second).toEqual({ success: true, data: { b: 2 } });

    const refreshCalls = fetchMock.mock.calls.filter(([url]) =>
      String(url).endsWith("/user/refresh-token")
    );
    expect(refreshCalls).toHaveLength(1);
  });

  it("clears the session when the refresh token is rejected", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(401, { message: "expired" }))
      .mockResolvedValueOnce(jsonResponse(401, { message: "invalid refresh" }));

    await expect(apiClient("/cart", { token: "access-1" })).rejects.toBeInstanceOf(ApiAuthError);

    expect(mockState.clearAuth).toHaveBeenCalled();
  });

  it("does not try to refresh without a token", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(401, { message: "No token" }));

    await expect(apiClient("/public")).rejects.toThrow("No token");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("wraps transport failures in ApiNetworkError", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Network request failed"));

    await expect(apiClient("/cart")).rejects.toBeInstanceOf(ApiNetworkError);
  });

  it("rethrows aborts unchanged", async () => {
    const abort = Object.assign(new Error("Aborted"), { name: "AbortError" });
    fetchMock.mockRejectedValueOnce(abort);

    await expect(apiClient("/cart")).rejects.toBe(abort);
  });

  it("surfaces the first validation detail", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(400, {
        success: false,
        message: "Validation failed",
        data: { details: [{ field: "email", message: "Email is required" }] },
      })
    );

    await expect(apiClient("/login")).rejects.toThrow("Email is required (email)");
  });

  it("falls back to the envelope message", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(429, { success: false, message: "Too many attempts" })
    );

    await expect(apiClient("/login")).rejects.toThrow("Too many attempts");
  });

  it("exposes status and code on ApiError", async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(409, {
        success: false,
        message: "Out of stock",
        data: { code: "OUT_OF_STOCK" },
      })
    );

    await expect(apiClient("/cart")).rejects.toEqual(
      expect.objectContaining({
        name: "ApiError",
        status: 409,
        code: "OUT_OF_STOCK",
      })
    );
  });
});
