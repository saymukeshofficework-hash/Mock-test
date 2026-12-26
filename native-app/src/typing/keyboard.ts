import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

const KEY = "tth-typing-external-keyboard";

/** Typing with a USB or Bluetooth keyboard: the phone's own keyboard stays closed. Remembered on this phone. */
export const useExternalKeyboard = create<{ external: boolean; setExternal: (v: boolean) => void }>((set) => ({
  external: false,
  setExternal: (external) => {
    set({ external });
    void AsyncStorage.setItem(KEY, external ? "1" : "0").catch(() => {});
  },
}));

void AsyncStorage.getItem(KEY).then((v) => { if (v === "1") useExternalKeyboard.setState({ external: true }); }).catch(() => {});
