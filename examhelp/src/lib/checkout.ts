/**
 * Client helpers for paid PDF notes (Razorpay checkout + secure download).
 * Server side lives in supabase/functions/notes-checkout (Supabase project "exam-hub").
 * The anon key is public by design; all checks happen in the edge function.
 */
export const CHECKOUT_URL =
  process.env.NEXT_PUBLIC_CHECKOUT_URL ?? "https://znulepzdihzhjmuvyroi.supabase.co/functions/v1/notes-checkout";
const ANON =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpudWxlcHpkaWh6aGptdXZ5cm9pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTExMjE5MjIsImV4cCI6MjEwNjY5NzkyMn0.XoqC6vNDJkEAxgtXLVPCpTxocv3lAa-ZBeg69OdbhdU";

export async function checkout<T = Record<string, unknown>>(payload: Record<string, unknown>): Promise<T & { error?: string }> {
  const r = await fetch(CHECKOUT_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: ANON, Authorization: `Bearer ${ANON}` },
    body: JSON.stringify(payload),
  });
  try {
    return (await r.json()) as T & { error?: string };
  } catch {
    return { error: `http_${r.status}` } as T & { error?: string };
  }
}

export const ADMIN_USER_KEY = "testhub_admin_user";
function adminUser() {
  try {
    return sessionStorage.getItem(ADMIN_USER_KEY) ?? "";
  } catch {
    return "";
  }
}

/** Private admin API (supabase/functions/testhub-admin). Username + password are checked on the server. */
export async function adminCall<T = Record<string, unknown>>(payload: Record<string, unknown>): Promise<T & { error?: string }> {
  try {
    const r = await fetch(CHECKOUT_URL.replace("notes-checkout", "testhub-admin"), {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: ANON, Authorization: `Bearer ${ANON}` },
      body: JSON.stringify({ username: adminUser(), ...payload }),
    });
    try {
      return (await r.json()) as T & { error?: string };
    } catch {
      return { error: `http_${r.status}` } as T & { error?: string };
    }
  } catch {
    return { error: "network" } as T & { error?: string };
  }
}

type RazorpayHandlerArgs = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayInstance = { open: () => void; on: (ev: string, cb: (e: unknown) => void) => void };
declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => RazorpayInstance;
  }
}

function loadRazorpay(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("razorpay_script"));
    document.body.appendChild(s);
  });
}

// Main-site login (tettesthub.in). URL and anon key are public (same as js/site-config.js).
const MAIN_URL = "https://ovaubhekxjtkodkhsybg.supabase.co";
const MAIN_ANON =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im92YXViaGVreGp0a29ka2hzeWJnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODc4NTk4NDMsImV4cCI6MjEwMzQzNTg0M30.KKDmp6mt2YEIKxI0BP5I7BvAgMAStNXJiwgUy3X4b2s";
const SESSION_KEY = "sb-ovaubhekxjtkodkhsybg-auth-token";

/**
 * Access token of the student logged in on the main site, refreshed if it has expired
 * (the saved session is updated so the main site keeps working). Undefined when logged out.
 */
export async function mainSiteAccessToken(): Promise<string | undefined> {
  try {
    const sess = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    if (!sess?.access_token) return undefined;
    if (!sess.expires_at || sess.expires_at * 1000 > Date.now() + 60_000) return sess.access_token;
    if (!sess.refresh_token) return undefined;
    const r = await fetch(`${MAIN_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: MAIN_ANON },
      body: JSON.stringify({ refresh_token: sess.refresh_token }),
    });
    if (!r.ok) return undefined;
    const fresh = await r.json();
    if (!fresh?.access_token) return undefined;
    localStorage.setItem(SESSION_KEY, JSON.stringify({ ...sess, ...fresh, expires_at: fresh.expires_at ?? Math.floor(Date.now() / 1000) + (fresh.expires_in ?? 3600) }));
    return fresh.access_token;
  } catch {
    return undefined;
  }
}

/**
 * Paid-series tokens (testhub_dl_*) are saved per browser. They belong to the account that was
 * logged in when they were saved, so when a different account logs in on the same browser they
 * are dropped (the server "claim" gives the new account its own purchases back). Same rule in
 * public/mock-tests/free-pass.js.
 */
export function forgetOtherAccountTokens() {
  try {
    const sess = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    const uid: string = sess?.user?.id || "anon";
    const owner = localStorage.getItem("testhub_tokens_owner");
    // logged out: keep the tokens and who they belong to, so the next login is still checked
    if (owner === uid || (uid === "anon" && owner)) return;
    // owner unknown (saved before this rule): keep them, so old buyers never lose access
    if (uid !== "anon" && owner && owner !== "anon") {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k && (k.startsWith("testhub_dl_") || k.startsWith("testhub_pending_"))) localStorage.removeItem(k);
      }
    }
    localStorage.setItem("testhub_tokens_owner", uid);
  } catch {
    /* private mode */
  }
}

/** Products whose ?buy= link must not open Razorpay by itself (owner, 2026-11-29). */
const TAP_FIRST = ["ctet-tests"];

/**
 * After the login page sends the student back with ?buy=<product>, runs `start(product)` once
 * (opens Razorpay) if they are now logged in, and removes the parameter from the address bar.
 */
export function resumeBuyAfterLogin(products: string[], start: (product: string) => void) {
  try {
    const u = new URL(location.href);
    const product = u.searchParams.get("buy");
    if (!product || !products.includes(product)) return;
    // inside Instagram / Facebook: move to Chrome first (Android), so register + payment happen there once
    if (IN_APP_RE.test(navigator.userAgent)) {
      if (/Android/i.test(navigator.userAgent)) openInRealBrowser(product);
      return;
    }
    // CTET ad link: show the page first; Razorpay opens only after the student taps Buy/Unlock.
    // `go=1` is added by buyNotes when that tap sent them to login, so it opens right after login.
    if (TAP_FIRST.includes(product) && u.searchParams.get("go") !== "1") {
      u.searchParams.delete("buy");
      history.replaceState(null, "", u.pathname + u.search + u.hash);
      return;
    }
    if (!localStorage.getItem(SESSION_KEY)) {
      // direct-buy link (e.g. from an ad) opened logged out: register first, then come back here
      // with ?buy=<product> kept, so Razorpay opens right after sign-up (owner, 2026-11-27)
      location.href = `/login.html?mode=signup&next=${encodeURIComponent(u.pathname + u.search)}`;
      return;
    }
    u.searchParams.delete("buy");
    u.searchParams.delete("go");
    history.replaceState(null, "", u.pathname + u.search + u.hash);
    if (localStorage.getItem(SESSION_KEY)) start(product);
  } catch {
    /* ignore */
  }
}

/** Products whose tests open on the main site (profiles.purchased_tests via tet-unlock). */
// Every test series (and the AG-3 combos, which include the tests) needs a login first, so the
// purchase is linked to the student's account and opens on any device (owner, 2026-11-24).
const needsLogin = (product: string) => product.startsWith("tet-") || product.endsWith("-tests") || product.startsWith("ag3-combo") || product.endsWith("-pack");

/** Asks the main site to add every paid TET / RRB series to the logged-in student's tests. */
export async function mainSiteUnlock(): Promise<boolean> {
  const access_token = await mainSiteAccessToken();
  if (!access_token) return false;
  try {
    const r = await fetch(`${MAIN_URL}/functions/v1/tet-unlock`, {
      method: "POST",
      headers: { apikey: MAIN_ANON, Authorization: `Bearer ${access_token}` },
    });
    return r.ok;
  } catch {
    return false;
  }
}

const pendingKey = (product: string) => `testhub_pending_${product}`;
function pendingOrders(product: string): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(pendingKey(product)) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/**
 * Auto-unlock: finds a paid order for `product` that this browser started, or that belongs to the
 * logged-in student, saves its token and returns it. Covers payments where the page reloaded
 * (UPI app switch) before the Razorpay success handler ran, and purchases made on another device.
 */
export async function claimPurchase(product: string): Promise<string | null> {
  const order_ids = pendingOrders(product);
  const access_token = await mainSiteAccessToken();
  if (!order_ids.length && !access_token) return null;
  try {
    const r = await checkout<{ token?: string }>({ action: "claim", product, order_ids, access_token });
    if (!r.token) return null;
    try {
      localStorage.setItem(`testhub_dl_${product}`, r.token);
      localStorage.removeItem(pendingKey(product));
    } catch {
      /* private mode */
    }
    return r.token;
  } catch {
    return null;
  }
}

export const downloadPath = (token: string) =>
  `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/download/?t=${encodeURIComponent(token)}`;

/**
 * Instagram / Facebook in-app browsers often cannot open PhonePe / GPay from Razorpay, so students
 * get stuck at the UPI step (owner, 2026-11-27). On Android we reopen the same page in Chrome with
 * ?buy=<product> (Chrome then asks for register/login and opens Razorpay); on iPhone we show how
 * to open it in Safari. Returns true when the page is being handed over to Chrome.
 */
// Checkout funnel log (owner 2026-11-27): did the Razorpay window open, was it closed, why did a payment fail.
// Insert-only table exam-hub.checkout_events (RLS: anon may insert, nobody may read with the anon key).
function logCheckout(ev: string, product: string, order_id?: string, detail?: string) {
  try {
    const base = CHECKOUT_URL.split("/functions/")[0];
    void fetch(`${base}/rest/v1/checkout_events`, {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json", apikey: ANON, Authorization: `Bearer ${ANON}`, Prefer: "return=minimal" },
      body: JSON.stringify({
        ev: ev.slice(0, 30),
        product: product.slice(0, 40),
        order_id: order_id?.slice(0, 40) ?? null,
        detail: detail?.slice(0, 300) ?? null,
        ua: navigator.userAgent.slice(0, 300),
      }),
    }).catch(() => {});
  } catch {
    /* logging must never break checkout */
  }
}

/** Short product name for WhatsApp help text and the phone sheet. */
function productLabel(product: string): string {
  const m: Record<string, string> = {
    "pcgd-tests": "MP Police GD टेस्ट",
    "pcgd-mpgk-pack": "MP Police GD Pack",
    "msup-tests": "Mahila Supervisor टेस्ट",
    "pcdr-tests": "MP Police Driver टेस्ट",
    "ag3-tests": "High Court AG-3 टेस्ट",
    "group4-tests": "Group-4 टेस्ट",
    "mppsc-tests": "MPPSC टेस्ट",
    "nt-tests": "Naib Tehsildar टेस्ट",
    "ctet-tests": "CTET टेस्ट",
    "ugcnet-tests": "UGC NET टेस्ट",
  };
  return m[product] ?? "TETTESTHUB टेस्ट";
}

const PHONE_KEY = "tth_buyer_phone";
function cleanPhone(v: string): string {
  let d = String(v || "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : "";
}

/**
 * WhatsApp number before Razorpay opens (owner, 21 Dec 2026): 8 of 10 people who open the payment
 * window don't pay and we had no way to help them. Resolves null when the buyer cancels.
 * Same sheet as /js/ask-phone.js on the static PDF pages.
 */
function askPhone(product: string): Promise<string | null> {
  return new Promise((resolve) => {
    let saved = "";
    try {
      saved = cleanPhone(localStorage.getItem(PHONE_KEY) || "");
    } catch {
      /* private mode */
    }
    document.getElementById("tth-phone")?.remove();
    const bg = document.createElement("div");
    bg.id = "tth-phone";
    bg.setAttribute("style", "position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;font:15px/1.45 system-ui,'Noto Sans Devanagari',sans-serif");
    bg.innerHTML =
      '<form style="background:#fff;color:#111;width:100%;max-width:520px;border-radius:16px 16px 0 0;padding:18px 18px 22px;box-shadow:0 -6px 24px rgba(0,0,0,.25)">' +
      '<b style="font-size:17px">अपना WhatsApp नंबर डालें</b>' +
      `<div style="font-size:13px;color:#555;margin:2px 0 10px">Enter your WhatsApp number · ${productLabel(product)}</div>` +
      '<input id="tth-ph" type="tel" inputmode="numeric" autocomplete="tel" maxlength="14" placeholder="10 अंकों का मोबाइल नंबर / 10-digit mobile" style="width:100%;box-sizing:border-box;padding:12px;border:1px solid #94a3b8;border-radius:10px;font-size:17px;letter-spacing:.5px">' +
      '<div id="tth-pherr" style="color:#b91c1c;font-size:13px;min-height:18px;margin-top:4px"></div>' +
      '<div style="font-size:12px;color:#555;margin-bottom:10px">पेमेंट में दिक्कत आने पर हम इसी नंबर पर मदद करेंगे। · We use it only to help if your payment gets stuck.</div>' +
      '<button type="submit" style="width:100%;padding:12px;border:0;border-radius:10px;background:#16a34a;color:#fff;font-weight:700;font-size:16px;cursor:pointer">आगे बढ़ें, पेमेंट करें · Continue to payment</button>' +
      '<button type="button" id="tth-phx" style="width:100%;margin-top:8px;padding:9px;border:0;background:none;color:#475569;font-size:14px;cursor:pointer">रद्द करें · Cancel</button>' +
      "</form>";
    document.body.appendChild(bg);
    const inp = document.getElementById("tth-ph") as HTMLInputElement;
    inp.value = saved;
    setTimeout(() => inp.focus(), 50);
    const close = (v: string | null) => {
      bg.remove();
      resolve(v);
    };
    document.getElementById("tth-phx")?.addEventListener("click", () => close(null));
    bg.addEventListener("click", (e) => {
      if (e.target === bg) close(null);
    });
    bg.querySelector("form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const p = cleanPhone(inp.value);
      if (!p) {
        const err = document.getElementById("tth-pherr");
        if (err) err.textContent = "सही 10 अंकों का नंबर डालें · Enter a valid 10-digit number";
        return;
      }
      try {
        localStorage.setItem(PHONE_KEY, p);
      } catch {
        /* private mode */
      }
      close(p);
    });
  });
}

// "Why did you close the payment?" sheet (owner 2026-11-28), GD only for now. One tap logs the reason to
// checkout_events (ev close_reason); WhatsApp help (number not shown on the page) for anyone stuck at UPI.
const HELP_WA = "https://wa.me/918770375866";
// Was GD only; from 21 Dec 2026 shown for every product (owner: WhatsApp help on every payment page).
function askCloseReason(product: string, order_id: string) {
  try {
    document.getElementById("tth-why")?.remove();
    const box = document.createElement("div");
    box.id = "tth-why";
    box.setAttribute("style", "position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#fff;color:#111;border-top:3px solid #1e3a8a;box-shadow:0 -6px 24px rgba(0,0,0,.25);padding:14px 16px 18px;font:15px/1.4 system-ui,sans-serif;max-width:520px;margin:0 auto;border-radius:14px 14px 0 0");
    const reasons: [string, string][] = [
      ["upi", "UPI / पेमेंट ऐप नहीं खुला · UPI app did not open"],
      ["later", "अभी सोच रहा हूँ · Thinking, will buy later"],
      ["price", "कीमत ज़्यादा लगी · Price feels high"],
      ["other", "कुछ और · Something else"],
    ];
    const wa = `${HELP_WA}?text=${encodeURIComponent(`नमस्ते, ${productLabel(product)} खरीदने में मदद चाहिए / I need help to pay`)}`;
    box.innerHTML =
      '<button aria-label="बंद करें / Close" style="position:absolute;right:10px;top:6px;border:0;background:none;font-size:22px;cursor:pointer">×</button>' +
      '<b>पेमेंट पूरा नहीं हुआ, क्या दिक्कत आई?</b><div style="font-size:13px;color:#555;margin-bottom:8px">Payment not done. What went wrong?</div>' +
      reasons.map(([k, t]) => `<button data-r="${k}" style="display:block;width:100%;text-align:left;margin:6px 0;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;background:#f8fafc;font-size:14px;cursor:pointer">${t}</button>`).join("") +
      `<a href="${wa}" target="_blank" rel="noopener" style="display:block;text-align:center;margin-top:10px;padding:11px;border-radius:10px;background:#16a34a;color:#fff;font-weight:700;text-decoration:none">WhatsApp पर मदद लें · Get help on WhatsApp</a>`;
    box.addEventListener("click", (e) => {
      const t = e.target as HTMLElement;
      const r = t.closest("[data-r]")?.getAttribute("data-r");
      if (r) logCheckout("close_reason", product, order_id, r);
      if (t.closest("a")) logCheckout("close_reason", product, order_id, "whatsapp");
      if (r || t.tagName === "BUTTON") box.remove();
    });
    document.body.appendChild(box);
  } catch {
    /* never break the page */
  }
}

const IN_APP_RE = /Instagram|FBAN|FBAV|FB_IAB|FBIOS/i;
function openInRealBrowser(product: string): boolean {
  const ua = navigator.userAgent;
  if (!IN_APP_RE.test(ua)) return false;
  const u = new URL(location.href);
  u.searchParams.set("buy", product);
  if (/Android/i.test(ua)) {
    const fallback = encodeURIComponent(u.toString());
    location.href = `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${fallback};end`;
    return true;
  }
  alert(
    "पेमेंट के लिए ऊपर ••• दबाकर \"Open in browser / ब्राउज़र में खोलें\" चुनें, फिर दोबारा Unlock दबाएँ।\n" +
      "To pay, tap ••• at the top, choose \"Open in browser\", then tap Unlock again.",
  );
  return false;
}

/**
 * Opens Razorpay checkout for `product`. On success the payment is verified on the
 * server and the buyer is sent to their private download page.
 */
export async function buyNotes(
  product: string,
  opts: { onState?: (s: "creating" | "open" | "verifying" | "idle") => void; onError?: (msg: string) => void; onPaid?: (token: string) => void },
) {
  const { onState = () => {}, onError = () => {}, onPaid } = opts;
  try {
    if (openInRealBrowser(product)) {
      logCheckout("inapp_to_chrome", product);
      return;
    }
    onState("creating");
    // purchases belong to the student's login, so they open on any device: log in first
    const access_token = await mainSiteAccessToken();
    // Test series need a login (see needsLogin); PDF notes still work without one.
    if (!access_token && needsLogin(product)) {
      // come back with ?buy=<product> so the payment opens right after login / sign-up
      const q = new URLSearchParams(location.search);
      q.set("buy", product);
      q.set("go", "1");
      window.location.href = `/login.html?next=${encodeURIComponent(`${location.pathname}?${q.toString()}`)}`;
      return;
    }
    const phone = await askPhone(product);
    if (phone === null) {
      onState("idle");
      return;
    }
    await loadRazorpay();
    const order = await checkout<{ order_id: string; key_id: string; amount: number; currency: string; name: string; description: string }>({
      action: "create",
      product,
      access_token,
    });
    if (order.error || !order.order_id) {
      logCheckout("create_error", product, undefined, String(order.error ?? "order"));
      onState("idle");
      onError(order.error ?? "order");
      return;
    }
    // remember the order so it can still unlock if the page reloads during payment
    try {
      localStorage.setItem(pendingKey(product), JSON.stringify([order.order_id, ...pendingOrders(product)].slice(0, 5)));
    } catch {
      /* private mode */
    }
    // the number is kept only in checkout_events (insert-only) next to this order, so we can help on WhatsApp
    logCheckout("phone", product, order.order_id, phone);
    // fill the logged-in student's email, name and the number typed above in Razorpay
    const prefill: Record<string, string> = { contact: phone };
    try {
      const u = JSON.parse(localStorage.getItem(SESSION_KEY) || "null")?.user;
      if (typeof u?.email === "string" && u.email.includes("@")) prefill.email = u.email;
      const nm = u?.user_metadata?.full_name;
      if (typeof nm === "string" && nm.trim()) prefill.name = nm.trim().slice(0, 60);
    } catch {
      /* private mode */
    }
    const rzp = new window.Razorpay!({
      key: order.key_id,
      prefill,
      order_id: order.order_id,
      amount: order.amount,
      currency: order.currency,
      name: order.name,
      description: order.description,
      theme: { color: "#1e3a8a" },
      modal: {
        ondismiss: () => {
          logCheckout("closed", product, order.order_id, `after_${Math.round((Date.now() - openedAt) / 1000)}s`);
          onState("idle");
          askCloseReason(product, order.order_id);
        },
      },
      handler: async (res: RazorpayHandlerArgs) => {
        onState("verifying");
        logCheckout("paid", product, order.order_id);
        try {
          const v = await checkout<{ token: string }>({
            action: "verify",
            order_id: res.razorpay_order_id,
            payment_id: res.razorpay_payment_id,
            signature: res.razorpay_signature,
          });
          if (v.token) {
            try {
              localStorage.setItem(`testhub_dl_${product}`, v.token);
              localStorage.removeItem(pendingKey(product));
            } catch {
              /* private mode */
            }
            // Meta Pixel: count a real sale only after the payment is verified (never for ₹0 orders)
            try {
              const rupees = Math.round(Number(order.amount) / 100);
              if (rupees > 0) {
                const fbq = (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq;
                // Lead also only on a real sale (owner 2026-12-05), so Lead-optimised ads learn from buyers
                fbq?.("track", "Lead", { content_name: product, value: rupees, currency: "INR" }, { eventID: "lead_" + res.razorpay_payment_id });
                fbq?.("track", "Purchase", { content_name: product, value: rupees, currency: "INR" }, { eventID: res.razorpay_payment_id });
              }
            } catch {
              /* pixel blocked */
            }
            if (onPaid) {
              onState("idle");
              onPaid(v.token);
            } else window.location.href = downloadPath(v.token);
          } else {
            onState("idle");
            onError(v.error ? `verify:${v.error}` : `verify:${res.razorpay_payment_id}`);
          }
        } catch {
          onState("idle");
          onError("verify_network");
        }
      },
    });
    rzp.on("payment.failed", (r: unknown) => {
      const e =
        (r as { error?: { code?: string; description?: string; source?: string; step?: string; reason?: string; metadata?: { payment_id?: string } } })
          ?.error ?? {};
      logCheckout("failed", product, order.order_id, [e.reason, e.step, e.source, e.code, e.description, e.metadata?.payment_id].filter(Boolean).join(" | "));
      onError("failed");
    });
    onState("open");
    // Meta Pixel: the payment popup opened (Lead moved to verified payment, owner 2026-12-05)
    try {
      const fbq = (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq;
      fbq?.("track", "InitiateCheckout", { content_name: product, value: order.amount / 100, currency: "INR" });
    } catch {
      /* pixel blocked */
    }
    const openedAt = Date.now();
    logCheckout("opened", product, order.order_id);
    rzp.open();
  } catch {
    onState("idle");
    onError("network");
  }
}
