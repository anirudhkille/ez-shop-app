import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { User } from "@/types/api";

type AuthStore = {
  /** Access token: memory only, never written to disk. */
  token: string;
  refreshToken: string;
  user: User | null;
  setSession: (session: { token: string; refreshToken?: string; user?: User | null }) => void;
  setToken: (token: string) => void;
  setUser: (user: User) => void;
  clearAuth: () => void;
};

// SecureStore has no web implementation, and the app also runs in a browser
// during development. Only the refresh token is persisted either way; the web
// build is a development target, so the XSS-readable localStorage fallback is
// accepted there rather than a native problem.
const secureStorage = {
  getItem: async (key: string) => {
    if (Platform.OS === "web") return globalThis.localStorage?.getItem(key) ?? null;
    return SecureStore.getItemAsync(key);
  },
  setItem: async (key: string, value: string) => {
    if (Platform.OS === "web") {
      globalThis.localStorage?.setItem(key, value);
      return;
    }
    await SecureStore.setItemAsync(key, value, {
      // Keep the refresh token off backups and unusable while locked.
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  },
  removeItem: async (key: string) => {
    if (Platform.OS === "web") {
      globalThis.localStorage?.removeItem(key);
      return;
    }
    await SecureStore.deleteItemAsync(key);
  },
};

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      token: "",
      refreshToken: "",
      user: null,
      setSession: ({ token, refreshToken, user }) =>
        set((state) => ({
          token,
          refreshToken: refreshToken ?? state.refreshToken,
          user: user ?? state.user,
        })),
      setToken: (token: string) => set({ token }),
      setUser: (user: User) => set({ user }),
      clearAuth: () => set({ token: "", refreshToken: "", user: null }),
    }),
    {
      name: "auth-session",
      storage: createJSONStorage(() => secureStorage),
      partialize: (state) => ({ refreshToken: state.refreshToken, user: state.user }),
    }
  )
);
