import AsyncStorage from "@react-native-async-storage/async-storage";
import type { QueryClient } from "@tanstack/react-query";
import type { CaDay } from "./currentAffairs";

const KEY = "tth-ca-latest";

/** Keeps the newest current affairs on the phone, so they show at once next time (and offline). */
export function rememberLatestCa(d: CaDay) {
  void AsyncStorage.setItem(KEY, JSON.stringify(d)).catch(() => undefined);
}

/** Shows the saved copy straight away. It is marked old, so the fresh one is still loaded. */
export async function restoreLatestCa(qc: QueryClient) {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return;
    const d = JSON.parse(raw) as CaDay;
    if (!d?.day || !Array.isArray(d.items)) return;
    for (const k of ["latest", d.day]) {
      if (qc.getQueryData(["ca", k]) === undefined) qc.setQueryData(["ca", k], d, { updatedAt: 0 });
    }
  } catch {
    // no saved copy: the screen loads from the internet as usual
  }
}
