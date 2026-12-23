import * as SecureStore from "expo-secure-store";
import { EXAMHELP_URL, HUB_FUNCTIONS_URL } from "@/lib/config";
import { timedFetch } from "@/lib/net";

type HubResult<T> = { ok: boolean; status: number; data: T | null };

/** exam-hub Edge Function notes-checkout: the app only reads daily current affairs from it. */
export const hubCall = <T>(body: Record<string, unknown>) => post<T>("notes-checkout", body);

/** exam-hub Edge Function app-open: tests and e-book pages for any signed-in account. */
export const appOpen = <T>(accessToken: string, body: Record<string, unknown>) => post<T>("app-open", { ...body, access_token: accessToken });

async function post<T>(fn: string, body: Record<string, unknown>): Promise<HubResult<T>> {
  const r = await timedFetch(`${HUB_FUNCTIONS_URL}/${fn}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  let data: T | null = null;
  try {
    data = (await r.json()) as T;
  } catch {
    data = null;
  }
  return { ok: r.ok, status: r.status, data };
}

const tokenKey = (userId: string, product: string) => `hubtok_${userId.replace(/[^a-zA-Z0-9]/g, "")}_${product.replace(/[^a-zA-Z0-9]/g, "_")}`;

/** Removes series tokens saved by app versions before 2.0.8. */
export async function clearSeriesTokens(userId: string, products: string[]) {
  await Promise.all(products.map((p) => SecureStore.deleteItemAsync(tokenKey(userId, p))));
}

export const publicHubTestUrl = (folder: string, n: number) => `${EXAMHELP_URL}/mock-tests/${folder}/tests/${String(n).padStart(2, "0")}.json`;
