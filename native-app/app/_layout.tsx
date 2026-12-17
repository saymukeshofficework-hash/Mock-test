import React, { useEffect, useRef } from "react";
import { Stack, router, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { Alert, AppState } from "react-native";
import * as Notifications from "expo-notifications";
import { useSettings } from "@/store/settings";
import { canAskPermission, ensurePermission, resyncFor } from "@/services/notifications";
import { tr } from "@/lib/i18n";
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
    const run = () => void resyncFor(uid);
    run();
    // 31: say why before the phone's permission dialog, once.
    void (async () => {
      if (!useSettings.persist.hasHydrated()) await new Promise<void>((r) => { const un = useSettings.persist.onFinishHydration(() => { un(); r(); }); });
      const st = useSettings.getState();
      if (st.notifAsked || !(await canAskPermission())) return;
      st.setNotifAsked();
      Alert.alert(tr(st.lang, "notifWhyTitle"), tr(st.lang, "notifWhy"), [
        { text: tr(st.lang, "notNow"), style: "cancel" },
        { text: tr(st.lang, "allow"), onPress: () => void ensurePermission().then(run) },
      ]);
    })();
    const sub = AppState.addEventListener("change", (s) => { if (s === "active") run(); });
    // 40: reminders follow a language change at once
    const unLang = useSettings.subscribe((s, prev) => { if (s.lang !== prev.lang) run(); });
    return () => { sub.remove(); unLang(); };
  }, [uid]);

  // Tapping a reminder opens the page it is about (current affairs, My Tests, home).
  // 23: each tap opens the page once, and never on top of a running test.
  const lastTap = Notifications.useLastNotificationResponse();
  const handledTap = useRef<string | null>(null);
  const pathname = usePathname();
  useEffect(() => {
    if (!lastTap || !session || !ready) return;
    const id = `${lastTap.notification.request.identifier}|${lastTap.notification.date}`;
    if (handledTap.current === id) return;
    handledTap.current = id;
    const url = lastTap.notification.request.content.data?.url;
    if (pathname.startsWith("/test/")) return;
    if (typeof url === "string" && url.startsWith("/")) router.push(url as never);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastTap, session, ready]);

  if (!fontsLoaded || !ready) return null;
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          {/* 69: dark icons on the light top bar in light mode */}
          <StatusBar style={dark ? "light" : "dark"} />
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
              <Stack.Screen name="ebooks/index" />
              <Stack.Screen name="ebooks/[id]" />
              <Stack.Screen name="change-password" />
            </Stack.Protected>
          </Stack>
        </QueryClientProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
