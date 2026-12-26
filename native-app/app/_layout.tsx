import React, { useEffect, useState } from "react";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { Alert, AppState } from "react-native";
import { useSettings } from "@/store/settings";
import { canAskPermission, ensurePermission, resyncFor } from "@/services/notifications";
import { tr } from "@/lib/i18n";
import { focusManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useFonts, NotoSansDevanagari_400Regular, NotoSansDevanagari_600SemiBold, NotoSansDevanagari_700Bold } from "@expo-google-fonts/noto-sans-devanagari";
import { useAuth } from "@/store/auth";
import { ThemeProvider, useColors, useIsDark } from "@/lib/theme";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { ReminderTap } from "@/components/ReminderTap";
import { UpdateSheet } from "@/components/UpdateSheet";
import { restoreLatestCa } from "@/services/caCache";

SplashScreen.preventAutoHideAsync().catch(() => undefined);
// React Query refetches stale screens when the app returns to the front (it has no window focus on Android).
focusManager.setEventListener((handle) => { const sub = AppState.addEventListener("change", (s) => handle(s === "active")); return () => sub.remove(); });
const queryClient = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 5 * 60 * 1000 } } });
void restoreLatestCa(queryClient);

/** True once the saved language/theme are read, so the app never opens in the wrong one (gives up after 1.5 s). */
function useSettingsReady() {
  const [ok, setOk] = useState(() => useSettings.persist.hasHydrated());
  useEffect(() => {
    if (ok) return;
    const done = () => setOk(true);
    const un = useSettings.persist.onFinishHydration(done);
    if (useSettings.persist.hasHydrated()) done();
    const id = setTimeout(done, 1500);
    return () => { un(); clearTimeout(id); };
  }, [ok]);
  return ok;
}

export default function RootLayout() {
  return <ThemeProvider><App /></ThemeProvider>;
}

function App() {
  const [fontsLoaded] = useFonts({ NotoSansDevanagari_400Regular, NotoSansDevanagari_600SemiBold, NotoSansDevanagari_700Bold });
  const authReady = useAuth((s) => s.ready);
  const ready = useSettingsReady() && authReady;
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
    const first = setTimeout(run, 2000); // after the first screen is drawn, so opening the app stays smooth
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
    return () => { clearTimeout(first); sub.remove(); unLang(); };
  }, [uid]);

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
              <Stack.Screen name="typing/index" />
              <Stack.Screen name="typing/practice" options={{ gestureEnabled: false }} />
              <Stack.Screen name="typing/cpct" options={{ gestureEnabled: false }} />
              <Stack.Screen name="change-password" />
            </Stack.Protected>
          </Stack>
          {session ? <ReminderTap /> : null}
          {session ? <UpdateSheet /> : null}
        </QueryClientProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
