import "react-native-url-polyfill/auto";
import { AppState } from "react-native";
import { createClient, type Session } from "@supabase/supabase-js";
import { MAIN_SUPABASE_ANON_KEY, MAIN_SUPABASE_URL } from "./config";
import { secureSessionStorage } from "./secureSessionStorage";
import { timedFetch } from "./net";

export const supabase = createClient(MAIN_SUPABASE_URL, MAIN_SUPABASE_ANON_KEY, {
  auth: {
    storage: secureSessionStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    storageKey: "tth-auth",
  },
  global: { fetch: (input, init) => timedFetch(input, init) },
});

/** The login saved on this phone, read without the internet (getSession waits for the network when it is over an hour old). */
export async function savedSession(): Promise<Session | null> {
  try {
    const s = JSON.parse((await secureSessionStorage.getItem("tth-auth")) ?? "null") as Session | null;
    return s?.access_token && s.refresh_token && s.user?.id ? s : null;
  } catch {
    return null;
  }
}

// Refresh tokens only while the app is in the foreground (Supabase RN guidance).
AppState.addEventListener("change", (s) => {
  if (s === "active") supabase.auth.startAutoRefresh();
  else supabase.auth.stopAutoRefresh();
});
