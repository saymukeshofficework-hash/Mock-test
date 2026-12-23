import { AppState } from "react-native";
import { create } from "zustand";
import type { Session } from "@supabase/supabase-js";
import { savedSession, supabase } from "@/lib/supabase";
import { secureSessionStorage } from "@/lib/secureSessionStorage";
import { SERIES } from "@/data/catalog";
import { getProfile, syncWebsitePurchases, type Profile } from "@/services/auth";
import { wipeUser } from "@/services/db";
import { clearSeriesTokens } from "@/services/hub";
import { dropOfflineKey } from "@/services/offline";
import { cancelAllReminders } from "@/services/notifications";
import type { Ctx } from "@/services/tests";

type AuthState = {
  ready: boolean;
  session: Session | null;
  profile: Profile | null;
  recovery: boolean;
  init: () => Promise<void>;
  refreshProfile: (sync?: boolean) => Promise<void>;
  logout: () => Promise<void>;
};

let started = false;

// The profile (name, opened tests) is kept encrypted on the phone, so tests don't look locked while it loads.
const profileKey = (uid: string) => `profile-${uid}`;
async function savedProfile(uid: string): Promise<Profile | null> {
  try {
    return JSON.parse((await secureSessionStorage.getItem(profileKey(uid))) ?? "null") as Profile | null;
  } catch {
    return null;
  }
}

export const useAuth = create<AuthState>((set, get) => ({
  ready: false,
  session: null,
  profile: null,
  recovery: false,
  async init() {
    if (started) return;
    started = true;
    // Open the app from the saved login at once; the login is refreshed below, after the first screen shows.
    const saved = await savedSession();
    if (saved) set({ session: saved, profile: await savedProfile(saved.user.id), ready: true });
    supabase.auth.onAuthStateChange((event, session) => {
      // No internet to refresh an old login: stay signed in. A login that really ended sends SIGNED_OUT.
      if (event === "INITIAL_SESSION" && !session && get().session) return;
      set({ session, recovery: event === "PASSWORD_RECOVERY" ? true : get().recovery });
      if (event === "SIGNED_IN") void get().refreshProfile(true);
      if (event === "SIGNED_OUT") set({ profile: null });
    });
    // 16: back from the website (e.g. after buying a series): pull purchases again, at most every 15 s.
    let lastSync = 0;
    AppState.addEventListener("change", (st) => {
      if (st === "active" && get().session && Date.now() - lastSync > 15_000) {
        lastSync = Date.now();
        void get().refreshProfile(true);
      }
    });
    const { data } = await supabase.auth.getSession();
    // Null here means either "no internet to refresh" (login still saved: keep it) or "logged out" (nothing saved).
    const session = data.session ?? ((await savedSession()) ? get().session : null);
    set({ session, ready: true });
    if (session) void get().refreshProfile(true);
  },
  async refreshProfile(sync = false) {
    const s = get().session;
    if (!s) return;
    // 71: use a fresh token (the stored one can expire while the app is in the background)
    if (sync) await syncWebsitePurchases((await supabase.auth.getSession().catch(() => null))?.data.session?.access_token ?? s.access_token);
    try {
      const profile = await getProfile(s.user.id);
      // Nothing came back (e.g. login not refreshed yet), logged out meanwhile, or nothing changed: keep what is shown.
      if (!profile || get().session?.user.id !== s.user.id || JSON.stringify(profile) === JSON.stringify(get().profile)) return;
      set({ profile });
      await secureSessionStorage.setItem(profileKey(s.user.id), JSON.stringify(profile));
    } catch {
      // keep the last profile while offline
    }
  },
  async logout() {
    const s = get().session;
    await cancelAllReminders(); // 26: no reminders after logout
    if (s) {
      const uid = s.user.id;
      await secureSessionStorage.removeItem(profileKey(uid)).catch(() => undefined);
      await wipeUser(uid).catch(() => undefined);
      await dropOfflineKey(uid).catch(() => undefined);
      await clearSeriesTokens(uid, [...new Set(SERIES.flatMap((x) => (x.product ? [x.product] : [])))]).catch(() => undefined);
    }
    await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
    set({ session: null, profile: null, recovery: false });
  },
}));

export function useCtx(): Ctx | null {
  const session = useAuth((s) => s.session);
  const profile = useAuth((s) => s.profile);
  if (!session) return null;
  return { userId: session.user.id, accessToken: session.access_token, purchased: profile?.purchased_tests ?? [] };
}
