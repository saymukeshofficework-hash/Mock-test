// Android app only: opens every test series and e-book to any REGISTERED user (owner, 23 Dec 2026).
// Every action needs a main-site login. The website keeps using notes-checkout with its own locks.
// E-books are served as page images only, a few at a time with short-lived links. Never return a PDF here.
// verify_jwt is false: the login token belongs to the main project and is checked in loggedInUser().
import { createClient } from "npm:@supabase/supabase-js@2";

const MAIN_URL = "https://ovaubhekxjtkodkhsybg.supabase.co";
// Public anon key, same value as js/site-config.js.
const MAIN_ANON =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im92YXViaGVreGp0a29ka2hzeWJnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc4NTk4NDMsImV4cCI6MjEwMzQzNTg0M30.KKDmp6mt2YEIKxI0BP5I7BvAgMAStNXJiwgUy3X4b2s";

// Test folders in the private "tests" bucket that the app lists, with the number of tests in each.
const TESTS: Record<string, number> = {
  ag3: 25, pcgd: 50, pcdr: 25, mpsi: 25, asi: 25, nt: 25, group4: 25, mppsc: 25, mppsc2: 25, jnv6: 15,
  rrbsm: 25, sscgd: 25, netp1: 25, neteng: 25, uptet: 25, ctet1: 25, ctet2ms: 25, ctet2sst: 25,
};
// E-books in the private "app-books" bucket. first = page of the stored set where this book starts.
const BOOKS: Record<string, { dir: string; first: number; pages: number }> = {
  mpgk: { dir: "mpgk", first: 1, pages: 209 },
  msup: { dir: "msup", first: 1, pages: 236 },
  gs5020: { dir: "gs", first: 1, pages: 232 },
  sci5000: { dir: "sci", first: 1, pages: 218 },
  mpsam25: { dir: "mpsam", first: 1, pages: 62 },
  mpsam26: { dir: "mpsam", first: 63, pages: 64 },
};
const PAGES_PER_CALL = 6;
const LINK_SECONDS = 300;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

async function loggedInUser(accessToken: unknown): Promise<string | null> {
  if (typeof accessToken !== "string" || accessToken.length < 20) return null;
  const r = await fetch(`${MAIN_URL}/auth/v1/user`, { headers: { apikey: MAIN_ANON, Authorization: `Bearer ${accessToken}` } });
  if (r.status >= 500) throw new Error("auth_unavailable");
  if (!r.ok) return null;
  const u = await r.json();
  return typeof u?.id === "string" && !u.is_anonymous ? u.id : null;
}

/** Same limiter as notes-checkout. Fails open, so a database hiccup never blocks a student. */
async function overLimit(key: string, windowSeconds: number, max: number): Promise<boolean> {
  try {
    const { data, error } = await db.rpc("rate_hit", { p_key: key, p_window_seconds: windowSeconds, p_max: max });
    return !error && data === false;
  } catch {
    return false;
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "method" }, 405);
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") return json({ error: "bad_request" }, 400);
    const user = await loggedInUser(body.access_token);
    if (!user) return json({ error: "login_required" }, 401);

    if (body.action === "test") {
      const folder = String(body.series ?? "");
      const n = Number(body.n);
      if (!Object.hasOwn(TESTS, folder) || !Number.isInteger(n) || n < 1 || n > TESTS[folder]) return json({ error: "not_found" }, 404);
      if (await overLimit(`app_test:user:${user}`, 3600, 80)) return json({ error: "rate_limited" }, 429);
      const { data, error } = await db.storage.from("tests").download(`${folder}/${String(n).padStart(2, "0")}.json`);
      if (error || !data) return json({ error: "no_test" }, 404);
      return new Response(await data.text(), { headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });
    }

    if (body.action === "book") {
      const id = String(body.book ?? "");
      const from = Number(body.from);
      if (!Object.hasOwn(BOOKS, id) || !Number.isInteger(from) || from < 1 || from > BOOKS[id].pages) return json({ error: "not_found" }, 404);
      if (await overLimit(`app_book:user:${user}`, 3600, 120)) return json({ error: "rate_limited" }, 429);
      const b = BOOKS[id];
      const paths: string[] = [];
      for (let n = from; n < from + PAGES_PER_CALL && n <= b.pages; n++) paths.push(`${b.dir}/p-${String(b.first + n - 1).padStart(3, "0")}.webp`);
      const { data, error } = await db.storage.from("app-books").createSignedUrls(paths, LINK_SECONDS);
      if (error || !data || data.some((d) => !d.signedUrl)) return json({ error: "storage" }, 500);
      return json({ pages: b.pages, from, urls: data.map((d) => d.signedUrl) });
    }
    return json({ error: "unknown_action" }, 400);
  } catch {
    return json({ error: "server" }, 500);
  }
});
