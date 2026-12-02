import React, { useEffect } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { AppState } from "react-native";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useSettings } from "@/store/settings";
import { listAttempts } from "@/services/attempts";
import { resyncReminders } from "@/services/notifications";
import { focusManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts, NotoSansDevanagari_400Regular, NotoSansDevanagari_600SemiBold, NotoSansDevanagari_700Bold } from "@expo-google-fonts/noto-sans-devanagari";
import { useAuth } from "@/store/auth";
import { useColors, useIsDark } from "@/lib/theme";
import { ErrorBoundary } from "@/components/ErrorBoundary";

SplashScreen.preventAutoHideAsync().catch(() => undefined);
// React Query refetches stale screens when the app returns to the front (it has no window focus on Android).
focusManager.setEventListener((handle) => { const sub = AppState.addEventListener("change", (s) => handle(s === "active")); return () => sub.remove(); });
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 5 * 60 * 1000 } } });

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ NotoSansDevanagari_400Regular, NotoSansDevanagari_600SemiBold, NotoSansDevanagari_700Bold });
  const ready = useAuth((s) => s.ready);
  const session = useAuth((s) => s.session);
  const init = useAuth((s) => s.init);
  const c = useColors();
  const dark = useIsDark();

  useEffect(() => {
    void init();
  }, [init]);
  useEffect(() => {
    if (fontsLoaded && ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [fontsLoaded, ready]);

  // Reminders: schedule from saved settings when signed in, and again each time the app comes back.
  const uid = session?.user.id;
  useEffect(() => {
    if (!uid) return;
    const run = async () => {
      if (!useSettings.persist.hasHydrated()) await new Promise<void>((r) => { const un = useSettings.persist.onFinishHydration(() => { un(); r(); }); });
      const st = useSettings.getState();
      const incomplete = (await listAttempts(uid, "in_progress").catch(() => [])).length > 0;
      await resyncReminders(st.notif, st.lang, incomplete);
    };
    void run();
    const sub = AppState.addEventListener("change", (s) => { if (s === "active") void run(); });
    return () => sub.remove();
  }, [uid]);

  // Tapping a reminder opens the page it is about (current affairs, My Tests, home).
  const lastTap = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const url = lastTap?.notification.request.content.data?.url;
    if (session && ready && typeof url === "string" && url.startsWith("/")) router.push(url as never);
  }, [lastTap, session, ready]);

  if (!fontsLoaded || !ready) return null;
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style={dark ? "light" : "light"} />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg }, animation: "slide_from_right" }}>
            <Stack.Protected guard={!session}>
              <Stack.Screen name="(auth)" />
            </Stack.Protected>
            <Stack.Protected guard={!!session}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="test/[key]" options={{ gestureEnabled: false, animation: "fade" }} />
              <Stack.Screen name="series/[id]" />
              <Stack.Screen name="exam-info/[id]" />
              <Stack.Screen name="result/[id]" options={{ gestureEnabled: false }} />
              <Stack.Screen name="solutions/[id]" />
              <Stack.Screen name="ca/[day]" />
              <Stack.Screen name="ca-quiz/[day]" />
              <Stack.Screen name="bookmarks" />
              <Stack.Screen name="change-password" />
            </Stack.Protected>
          </Stack>
        </QueryClientProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
