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

/** Alert shown when a locked item is tapped: Cancel or "WhatsApp करें". */
export function askUnlock(title: string, message: string, item: string, cancel: string) {
  Alert.alert(title, `${message}\n\n${UNLOCK_HINT}`, [
    { text: cancel, style: "cancel" },
    { text: UNLOCK_BUTTON, onPress: () => openUnlockWhatsApp(item) },
  ]);
}

export const UNLOCK_BUTTON = "WhatsApp करें / WhatsApp us";
export const CARE_NUMBER = LINKS.whatsapp.replace(/\D/g, "").slice(-10);
export const UNLOCK_HINT = `अनलॉक करने के लिए हमारे नंबर ${CARE_NUMBER} पर WhatsApp करें। / WhatsApp us on ${CARE_NUMBER} to unlock.`;
