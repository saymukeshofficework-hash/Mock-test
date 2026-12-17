import * as SecureStore from "expo-secure-store";
import { EXAMHELP_URL, HUB_FUNCTIONS_URL } from "@/lib/config";
import { timedFetch } from "@/lib/net";

/** exam-hub Edge Function notes-checkout. Only read actions are used by the app (no checkout). */
export async function hubCall<T>(body: Record<string, unknown>): Promise<{ ok: boolean; status: number; data: T | null }> {
  const r = await timedFetch(`${HUB_FUNCTIONS_URL}/notes-checkout`, {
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

/**
 * Access token for a paid series bought on the website by this account
 * (notes-checkout "claim"). Cached per account in SecureStore.
 */
export async function getSeriesToken(userId: string, accessToken: string, product: string, refresh = false): Promise<string | null> {
  const k = tokenKey(userId, product);
  if (!refresh) {
    const cached = await SecureStore.getItemAsync(k);
    if (cached) return cached;
  }
  const res = await hubCall<{ token?: string }>({ action: "claim", product, access_token: accessToken });
  if (res.ok && res.data?.token) {
    await SecureStore.setItemAsync(k, res.data.token);
    return res.data.token;
  }
  if (res.status === 404) await SecureStore.deleteItemAsync(k);
  if (res.status === 401 || res.status === 403 || res.status === 404 || res.ok) return null;
  throw new Error(`http_${res.status}`); // server error: access unknown, not withdrawn
}

export async function clearSeriesTokens(userId: string, products: string[]) {
  await Promise.all(products.map((p) => SecureStore.deleteItemAsync(tokenKey(userId, p))));
}

export const publicHubTestUrl = (folder: string, n: number) => `${EXAMHELP_URL}/mock-tests/${folder}/tests/${String(n).padStart(2, "0")}.json`;

/** Download link for an e-book PDF this account owns (notes-checkout "download"). Null when not owned. */
export async function ebookDownloadUrl(userId: string, accessToken: string, product: string): Promise<{ url?: string; error?: string } | null> {
  const token = await getSeriesToken(userId, accessToken, product);
  if (!token) return null;
  const res = await hubCall<{ url?: string; error?: string }>({ action: "download", token, pdf: product });
  return res.data ?? { error: `http_${res.status}` };
}
