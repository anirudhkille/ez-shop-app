import { Stack, useRouter, useSegments, type ErrorBoundaryProps } from "expo-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Toast from "react-native-toast-message";
import { StatusBar, StyleSheet, View } from "react-native";
import { useEffect, useState } from "react";
import * as SplashScreen from "expo-splash-screen";
import { useFonts } from "expo-font";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";

import { StripeProvider } from "@/lib/stripe";
import { useAuthStore } from "@/store/auth";
import { useAuthHydrated } from "@/hooks/useAuthHydrated";
import { useSessionBootstrap } from "@/hooks/useSessionBootstrap";
import { ApiAuthError } from "@/api/client";
import { toastConfig } from "@/lib/toastConfig";
import { colors, fonts } from "@/constant/color";
import Text from "@/components/ui/text";
import Button from "@/components/ui/button";

SplashScreen.preventAutoHideAsync().catch(() => {});

/** Reachable without a token: every screen in the `(auth)` group. */

/**
 * The toast is absolutely positioned from the top of the window, so a fixed
 * offset put it underneath the status bar (clock, battery, notch). Measure the
 * real inset instead so it always lands just below the system UI.
 */
function AppToast() {
  const insets = useSafeAreaInsets();

  return <Toast position="top" topOffset={insets.top + 8} config={toastConfig} />;
}

/** No point retrying a request the server refused on auth grounds. */
const retryUnlessAuthError = (failureCount: number, error: unknown) => {
  if (error instanceof ApiAuthError) return false;
  return failureCount < 2;
};

export default function RootLayout() {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: retryUnlessAuthError,
            staleTime: 60_000,
            // Keep recently viewed lists in memory briefly, then drop them so a
            // long session does not hold every product payload it ever fetched.
            gcTime: 15 * 60_000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );
  const router = useRouter();
  const segments = useSegments();
  const token = useAuthStore((s) => s.token);

  const [fontsLoaded] = useFonts({
    BarlowCondensed_700Bold: require("../assets/fonts/BarlowCondensed-Bold.ttf"),
    BarlowCondensed_600SemiBold: require("../assets/fonts/BarlowCondensed-SemiBold.ttf"),
    Outfit_400Regular: require("../assets/fonts/Outfit-Regular.ttf"),
    Outfit_500Medium: require("../assets/fonts/Outfit-Medium.ttf"),
    Outfit_600SemiBold: require("../assets/fonts/Outfit-SemiBold.ttf"),
    Outfit_700Bold: require("../assets/fonts/Outfit-Bold.ttf"),
  });

  const hydrated = useAuthHydrated();
  const bootstrapped = useSessionBootstrap(hydrated);

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded]);

  useEffect(() => {
    if (!hydrated || !bootstrapped) return;

    // The index route yields no segment, so the root segment is undefined
    // there. `(auth)` is the only public group, so the check stays correct as
    // screens are added to or removed from it. Widened to string because the
    // generated route union does not include layout-less groups.
    const rootSegment: string | undefined = segments[0];
    const isPublic = rootSegment === "(auth)";

    if (!token && !isPublic) {
      router.replace("/login");
    } else if (token && isPublic) {
      router.replace("/home");
    }
  }, [hydrated, bootstrapped, token, segments, router]);

  if (!fontsLoaded || !hydrated || !bootstrapped) return null;

  const publishableKey = process.env.EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "";

  const app = (
    <QueryClientProvider client={queryClient}>
      <StatusBar barStyle="dark-content" />
      <Stack
        screenOptions={{
          headerTitleAlign: "center",
          headerStyle: { backgroundColor: colors.background },
          // Titles were inheriting the system UI font while every heading in
          // the app runs in Barlow Condensed, so pushed screens looked like a
          // different app from the tab screens.
          headerTitleStyle: {
            color: colors.foreground,
            fontFamily: fonts.display,
            fontSize: 19,
          },
          headerTintColor: colors.foreground,
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: "fade",
        }}
      >
        <Stack.Screen name="(tabs)" />
      </Stack>
      <AppToast />
    </QueryClientProvider>
  );

  return (
    <SafeAreaProvider style={{ flex: 1, backgroundColor: colors.background }}>
      <StripeProvider publishableKey={publishableKey}>{app}</StripeProvider>
    </SafeAreaProvider>
  );
}

/** Last-resort screen for render errors anywhere below the root layout. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={styles.errorScreen}>
      <Text size={22} weight="700" variant="display" style={styles.errorTitle}>
        Something went wrong
      </Text>
      <Text size={14} color="muted" style={styles.errorBody}>
        {error.message || "An unexpected error occurred."}
      </Text>
      <Button text="Try again" onPress={retry} style={styles.errorButton} />
    </View>
  );
}

const styles = StyleSheet.create({
  errorScreen: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 24,
    backgroundColor: colors.background,
  },
  errorTitle: { textAlign: "center" },
  errorBody: { textAlign: "center" },
  errorButton: { alignSelf: "stretch", maxWidth: 240, marginTop: 8 },
});
