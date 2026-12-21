import { useState } from "react";
import { TurboModuleRegistry } from "react-native";
import Toast from "react-native-toast-message";

import { postGoogleMobile } from "@/api/user";
import { useAuthStore } from "@/store/auth";

type GoogleSigninApi = typeof import("@react-native-google-signin/google-signin");

const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

/**
 * Expo Go (and any binary without the native module) cannot load the Google
 * Sign-In package: it throws while being evaluated. Check the turbo module
 * first, then import lazily so the rest of the app still runs.
 */
export const isGoogleSigninAvailable = TurboModuleRegistry.get("RNGoogleSignin") !== null;

let loadedGoogleSignin: GoogleSigninApi | null | undefined;

const loadGoogleSignin = async (): Promise<GoogleSigninApi | null> => {
  if (loadedGoogleSignin !== undefined) return loadedGoogleSignin;

  if (!isGoogleSigninAvailable) {
    loadedGoogleSignin = null;
    return loadedGoogleSignin;
  }

  try {
    loadedGoogleSignin = await import("@react-native-google-signin/google-signin");
  } catch {
    loadedGoogleSignin = null;
  }

  return loadedGoogleSignin;
};

let configured = false;

const configure = (google: GoogleSigninApi) => {
  if (configured || !webClientId) return;
  google.GoogleSignin.configure({ webClientId });
  configured = true;
};

type SignInResult =
  | { type: "success"; data: { idToken?: string | null } }
  | { type: "cancelled" }
  | { idToken?: string | null };

export const useGoogleLogin = () => {
  const setSession = useAuthStore((s) => s.setSession);
  const [isPending, setPending] = useState(false);

  const startGoogleLogin = async () => {
    if (!webClientId) {
      Toast.show({ type: "error", text1: "Google sign-in is not configured" });
      return;
    }

    const google = await loadGoogleSignin();
    if (!google) {
      Toast.show({ type: "error", text1: "Google sign-in is not available in this build" });
      return;
    }

    configure(google);
    setPending(true);

    const { GoogleSignin, isErrorWithCode, statusCodes } = google;

    try {
      await GoogleSignin.hasPlayServices();
      const result = (await GoogleSignin.signIn()) as SignInResult;
      const idToken =
        "type" in result
          ? result.type === "success"
            ? result.data.idToken
            : null
          : result.idToken;

      if (!idToken) {
        Toast.show({ type: "error", text1: "Google sign-in did not return a token" });
        return;
      }

      const res = await postGoogleMobile(idToken);
      const session = res.data;

      if (!session) {
        Toast.show({ type: "error", text1: "Google sign-in failed" });
        return;
      }

      setSession({
        token: session.accessToken,
        refreshToken: session.refreshToken,
        user: session.user,
      });
      Toast.show({ type: "success", text1: "Signed in with Google" });
    } catch (error) {
      if (isErrorWithCode(error)) {
        if (error.code === statusCodes.SIGN_IN_CANCELLED) return;

        if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
          Toast.show({
            type: "error",
            text1: "Google Play Services is unavailable on this device",
          });
          return;
        }

        const code = error.code as string;
        if (code === "CONFIGURATION_NOT_FOUND" || code === "INVALID_CLIENT") {
          Toast.show({
            type: "error",
            text1: "Google sign-in is not configured on this build. Contact support.",
          });
          return;
        }

        if (code === "SIGN_IN_FAILED") {
          Toast.show({
            type: "error",
            text1: "Google sign-in failed. Try again or use email login.",
          });
          return;
        }
      }

      Toast.show({ type: "error", text1: "Google sign-in failed" });
    } finally {
      setPending(false);
    }
  };

  return { startGoogleLogin, isPending };
};
