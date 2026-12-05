import { parseTestKey } from "@/data/catalog";
import type { NTest, ScoreResult } from "@/engine/types";
import { finishAttempt, getAttempt, listAttempts, markQueued, type Attempt } from "./attempts";
import { loadTest, saveTest } from "./offline";
import { scoreAttempt } from "./tests";

const inFlight = new Set<string>();

export type SubmitOutcome = { kind: "done"; result: ScoreResult & { timeSec: number } } | { kind: "queued" };

/**
 * Submits once. Hub series score on the device; main series need the server, so with no
 * network the attempt is queued and scored later (idempotent: a submitted attempt stays as it is).
 */
export async function submitAttempt(att: Attempt, test: NTest, remainingSec: number): Promise<SubmitOutcome> {
  const fresh = await getAttempt(att.id);
  if (fresh?.status === "submitted" && fresh.result) return { kind: "done", result: fresh.result };
  const parsed = parseTestKey(att.test_key);
  if (!parsed) throw new Error("bad_test_key");
  const timeSec = Math.max(0, att.total_sec - Math.round(remainingSec));
  await markQueued(att.id, Math.round(remainingSec));
  try {
    const r = await scoreAttempt(test, parsed.series, parsed.n, att.answers);
    const { solutions, ...rest } = r;
    // Answer keys/solutions stay only in the encrypted test copy, never in plain attempt rows.
    if (solutions && !test.key_) await saveTest(att.user_id, { ...test, key_: solutions }, "session");
    const result = { ...rest, timeSec };
    await finishAttempt(att.id, result);
    return { kind: "done", result };
  } catch {
    return { kind: "queued" };
  }
}

/** Scores queued attempts once the network is back. Returns how many were completed.
 *  onlyId: retry just that attempt (Retry on one result), not every pending one. */
export async function retryQueued(userId: string, onlyId?: string): Promise<number> {
  return (await retryQueuedDetail(userId, onlyId)).done;
}
/** Same, plus whether the server refused one (so the screen can say it isn't an internet problem). */
export async function retryQueuedDetail(userId: string, onlyId?: string): Promise<{ done: number; rejected: Set<string> }> {
  const queued = (await listAttempts(userId, "queued")).filter((a) => !onlyId || a.id === onlyId);
  let n = 0;
  const rejected = new Set<string>();
  for (const a of queued) {
    if (inFlight.has(a.id)) continue; // already being sent from another screen: no duplicate request
    inFlight.add(a.id);
    try {
      const parsed = parseTestKey(a.test_key);
      const test = await loadTest(userId, a.test_key);
      if (!parsed || !test) continue;
      const r = await scoreAttempt(test, parsed.series, parsed.n, a.answers);
      const { solutions, ...rest } = r;
      if (solutions && !test.key_) await saveTest(userId, { ...test, key_: solutions }, "session");
      await finishAttempt(a.id, { ...rest, timeSec: Math.max(0, a.total_sec - a.remaining_sec) });
      n++;
    } catch (e) {
      // still offline: try again later. A refusal by the server is reported to the screen.
      if (e instanceof Error && e.name === "ScoreRejected") rejected.add(a.id);
    } finally {
      inFlight.delete(a.id);
    }
  }
  return { done: n, rejected };
}
