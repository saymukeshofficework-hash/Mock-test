import * as Network from "expo-network";
import { supabase } from "@/lib/supabase";
import { isFreeTest, testKey, type Series } from "@/data/catalog";
import { normalizeHub, normalizeMain } from "@/engine/normalize";
import { fromRpc, mainPayload, scoreClient, type Answers, type RpcScore } from "@/engine/scoring";
import type { NTest, ScoreResult } from "@/engine/types";
import { timedFetch } from "@/lib/net";
import { appOpen, publicHubTestUrl } from "./hub";
import { loadTest } from "./offline";

export type Ctx = { userId: string; accessToken: string };
export type FetchResult =
  | { status: "ok"; test: NTest; offline?: boolean }
  | { status: "login" }
  | { status: "offline" }
  | { status: "error"; message: string };

async function online(): Promise<boolean> {
  try {
    const s = await Network.getNetworkStateAsync();
    return s.isConnected !== false && s.isInternetReachable !== false;
  } catch {
    return true;
  }
}

async function fetchRemote(series: Series, n: number, ctx: Ctx | null): Promise<FetchResult> {
  const key = testKey(series.id, n);
  if (series.source === "main") {
    if (!ctx) return { status: "login" };
    const id = series.mainId!(n);
    const { data, error } = await supabase.rpc("app_get_test_questions", { p_test_id: id });
    if (error) return { status: "error", message: error.message };
    if (!Array.isArray(data) || data.length === 0) return { status: "error", message: "no_test" };
    return { status: "ok", test: normalizeMain(key, series, n, data) };
  }
  const folder = series.folder!;
  if (isFreeTest(n)) {
    const r = await timedFetch(publicHubTestUrl(folder, n));
    if (!r.ok) return { status: "error", message: `http_${r.status}` };
    return { status: "ok", test: normalizeHub(key, series, n, await r.json()) };
  }
  if (!ctx) return { status: "login" };
  const res = await appOpen<{ questions?: unknown }>(await freshAccessToken(ctx), { action: "test", series: folder, n });
  if (res.status === 401) return { status: "login" };
  if (!res.ok || !Array.isArray(res.data?.questions)) return { status: "error", message: `http_${res.status}` };
  return { status: "ok", test: normalizeHub(key, series, n, res.data as never) };
}

/**
 * Loads a test. Every test is open to any registered account; the server checks the login.
 * Offline, the encrypted copy is used.
 */
export async function fetchTest(series: Series, n: number, ctx: Ctx | null): Promise<FetchResult> {
  const key = testKey(series.id, n);
  if (!(await online())) {
    const cached = ctx ? await loadTest(ctx.userId, key) : null;
    return cached ? { status: "ok", test: cached, offline: true } : { status: "offline" };
  }
  try {
    const res = await fetchRemote(series, n, ctx);
    // 59: internet "on" but not working (server/RPC error): use the downloaded copy if there is one
    if (res.status === "error" && ctx) {
      const cached = await loadTest(ctx.userId, key);
      if (cached) return { status: "ok", test: cached, offline: true };
    }
    return res;
  } catch (e) {
    const cached = ctx ? await loadTest(ctx.userId, key) : null;
    if (cached) return { status: "ok", test: cached, offline: true };
    return { status: "error", message: e instanceof Error ? e.message : String(e) };
  }
}

/** Scores an attempt the same way the website does. Main tests need the server; hub tests score on device. */
export async function scoreAttempt(test: NTest, series: Series, n: number, answers: Answers): Promise<ScoreResult> {
  if (test.scoring.kind === "marks") return scoreClient(test, answers);
  const { data, error } = await supabase.rpc("app_score_test_attempt", { p_test_id: series.mainId!(n), p_answers: mainPayload(test, answers) });
  if (error || !data) {
    const msg = error?.message ?? "score_failed";
    const e = new Error(msg);
    // The server answered but refused (not a network/timeout problem): retrying won't help.
    if (error && !/fetch|network|abort|timeout|timed out/i.test(msg)) e.name = "ScoreRejected";
    throw e;
  }
  return fromRpc(test, data as RpcScore);
}

/** 71: after a long time in the background the saved access token may have expired; getSession refreshes it. */
export async function freshAccessToken(ctx: Ctx): Promise<string> {
  try {
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? ctx.accessToken;
  } catch {
    return ctx.accessToken;
  }
}
