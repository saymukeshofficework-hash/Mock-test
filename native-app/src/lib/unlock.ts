import { Alert, Linking } from "react-native";
import { LINKS } from "@/lib/config";
import { payAndUnlock } from "@/services/pay";
import { useAuth } from "@/store/auth";

// Locked test / e-book: "अनलॉक करें" opens Razorpay (owner, 18 Dec 2026), and the WhatsApp help button
// stays. The WhatsApp number lives only in LINKS.whatsapp (src/lib/config.ts). No price text in the app.
export function unlockWhatsAppUrl(item: string) {
  const text = `नमस्ते, मुझे TETTESTHUB ऐप में यह अनलॉक करवाना है / Please unlock this for me: ${item}`;
  return `${LINKS.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function openUnlockWhatsApp(item: string) {
  void Linking.openURL(unlockWhatsAppUrl(item));
}

/** Pays for `product` with Razorpay, then refreshes what the account can open. Returns true when unlocked. */
export async function runUnlock(product: string, item: string): Promise<boolean> {
  const r = await payAndUnlock(product).catch(() => ({ ok: false as const, reason: "error" as const, detail: "network" }));
  if (r.ok) {
    await useAuth.getState().refreshProfile(true);
    Alert.alert("✅ अनलॉक हो गया / Unlocked");
    return true;
  }
  if (r.reason === "cancelled") return false;
  Alert.alert(
    r.reason === "login" ? "पहले लॉगिन करें / Please log in first" : "अनलॉक नहीं हुआ / Could not unlock",
    r.reason === "login" ? undefined : "पैसे कट गए हों तो WhatsApp पर बताएँ। / If money was deducted, tell us on WhatsApp.",
    [{ text: "OK", style: "cancel" }, { text: UNLOCK_BUTTON, onPress: () => openUnlockWhatsApp(`${item} (${r.detail ?? ""})`) }],
  );
  return false;
}

/** Alert shown when a locked item is tapped: Cancel, WhatsApp help, and Unlock (Razorpay) when it can be bought. */
export function askUnlock(item: string, cancel: string, onUnlock?: () => void) {
  Alert.alert(UNLOCK_TITLE, undefined, [
    { text: cancel, style: "cancel" },
    { text: UNLOCK_BUTTON, onPress: () => openUnlockWhatsApp(item) },
    ...(onUnlock ? [{ text: PAY_BUTTON, onPress: onUnlock }] : []),
  ]);
}

export const UNLOCK_TITLE = "अनलॉक करें / Unlock";
export const PAY_BUTTON = "अनलॉक करें / Unlock";
export const UNLOCK_BUTTON = "मदद के लिए WhatsApp करें / WhatsApp for help";
