import RazorpayCheckout from "react-native-razorpay";
import type { Series } from "@/data/catalog";
import { hubCall } from "./hub";
import { supabase } from "@/lib/supabase";

// Unlock with Razorpay inside the app (owner, 18 Dec 2026). Same server and prices as the website:
// notes-checkout "create" makes the order for this account, "verify" checks the signature.
// The app shows no price itself; Razorpay's own sheet shows the amount.

/** Website product that unlocks a series, or null if it can't be unlocked by payment. */
export function productForSeries(s: Series): string | null {
  if (s.product) return s.product;
  if (s.id.startsWith("tetp-") || s.id.startsWith("tets-")) return `tet-${s.id}`;
  if (s.id === "cpct-exam") return "tet-cpct";
  if (s.id.startsWith("rrbntpc-g-")) return "rrbg-tests";
  if (s.id.startsWith("rrbntpc-u-")) return "rrbu-tests";
  return null;
}

export type PayResult = { ok: true } | { ok: false; reason: "cancelled" | "login" | "error"; detail?: string };

export async function payAndUnlock(product: string): Promise<PayResult> {
  const { data } = await supabase.auth.getSession().catch(() => ({ data: { session: null } }));
  const session = data.session;
  if (!session) return { ok: false, reason: "login" };
  const order = await hubCall<{ order_id?: string; key_id?: string; amount?: number; currency?: string; name?: string; description?: string; error?: string }>({
    action: "create",
    product,
    access_token: session.access_token,
  });
  const o = order.data;
  if (!o?.order_id || !o.key_id) return { ok: false, reason: "error", detail: o?.error ?? `http_${order.status}` };
  // never take money in test mode (repo rule)
  if (o.key_id.startsWith("rzp_test_")) return { ok: false, reason: "error", detail: "test_key" };
  const email = session.user.email && !session.user.email.endsWith("students.tettesthub.app") ? session.user.email : undefined;
  const name = (session.user.user_metadata?.full_name as string | undefined)?.trim().slice(0, 60);
  let res: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string };
  try {
    res = await RazorpayCheckout.open({
      key: o.key_id,
      order_id: o.order_id,
      amount: o.amount,
      currency: o.currency ?? "INR",
      name: o.name ?? "TETTESTHUB",
      description: o.description ?? "",
      prefill: { ...(email ? { email } : {}), ...(name ? { name } : {}) },
      theme: { color: "#5632B5" },
    });
  } catch (e) {
    const code = (e as { code?: number })?.code;
    // code 0 = closed / cancelled by the student
    return { ok: false, reason: code === 0 ? "cancelled" : "error", detail: String((e as { description?: string })?.description ?? code ?? "") };
  }
  const v = await hubCall<{ token?: string; error?: string }>({
    action: "verify",
    order_id: res.razorpay_order_id,
    payment_id: res.razorpay_payment_id,
    signature: res.razorpay_signature,
  });
  if (!v.data?.token) return { ok: false, reason: "error", detail: `verify:${v.data?.error ?? v.status}:${res.razorpay_payment_id}` };
  return { ok: true };
}
