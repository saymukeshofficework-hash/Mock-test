import { Alert, Linking } from "react-native";
import { LINKS } from "@/lib/config";

// Locked test / e-book: the student asks customer care on WhatsApp to unlock it.
// The number lives only in LINKS.whatsapp (src/lib/config.ts). No price or payment in the app.
export function unlockWhatsAppUrl(item: string) {
  const text = `नमस्ते, मुझे TETTESTHUB ऐप में यह अनलॉक करवाना है / Please unlock this for me: ${item}`;
  return `${LINKS.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function openUnlockWhatsApp(item: string) {
  void Linking.openURL(unlockWhatsAppUrl(item));
}

/** Alert shown when a locked item is tapped: only "अनलॉक करें" and the WhatsApp button (owner, 23 Dec 2026). */
export function askUnlock(item: string, cancel: string) {
  Alert.alert(UNLOCK_TITLE, undefined, [
    { text: cancel, style: "cancel" },
    { text: UNLOCK_BUTTON, onPress: () => openUnlockWhatsApp(item) },
  ]);
}

export const UNLOCK_TITLE = "अनलॉक करें / Unlock";
export const UNLOCK_BUTTON = "अनलॉक के लिए WhatsApp करें / WhatsApp to unlock";
