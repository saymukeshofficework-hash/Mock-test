import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { EXAMHELP_URL } from "@/lib/config";
import { timedFetch } from "@/lib/net";

/**
 * "New update" screen. The website file examhelp/public/app-update.json says what the newest Play Store version is.
 * Change that file only after Google Play shows the new version; without the file nothing is shown. All text in it is English.
 */
export type AppUpdate = { versionCode: number; version: string; intro?: string; sections: { title: string; items: string[] }[] };

const DISMISSED = "tth-update-dismissed";
const REMIND_MS = 24 * 60 * 60 * 1000; // closed with ✕: ask again after a day

export const installedVersionCode = (): number => Number(Constants.expoConfig?.extra?.versionCode) || 0;

export function parseUpdate(raw: unknown, installed: number): AppUpdate | null {
  const u = raw as AppUpdate | null;
  if (!u || typeof u !== "object" || typeof u.versionCode !== "number" || typeof u.version !== "string") return null;
  if (!installed || u.versionCode <= installed) return null;
  const sections = (Array.isArray(u.sections) ? u.sections : []).filter((s) => s && typeof s.title === "string" && Array.isArray(s.items));
  return { ...u, sections };
}

/** The newer version to offer now, or null. Any problem means no screen: this must never get in the way. */
export async function checkUpdate(): Promise<AppUpdate | null> {
  try {
    const r = await timedFetch(`${EXAMHELP_URL}/app-update.json`, { cache: "no-store" }, 8000);
    if (!r.ok) return null;
    const u = parseUpdate(await r.json(), installedVersionCode());
    if (!u) return null;
    const d = JSON.parse((await AsyncStorage.getItem(DISMISSED)) ?? "null") as { code: number; at: number } | null;
    return d && d.code === u.versionCode && Date.now() - d.at < REMIND_MS ? null : u;
  } catch {
    return null;
  }
}

export const dismissUpdate = (code: number) => AsyncStorage.setItem(DISMISSED, JSON.stringify({ code, at: Date.now() })).catch(() => undefined);
