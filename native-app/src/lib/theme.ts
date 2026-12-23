import { createContext, createElement, useContext, type ReactNode } from "react";
import { useColorScheme } from "react-native";
import { useSettings } from "@/store/settings";

export const brand = {
  navy: "#5632B5", // website purple (tettesthub.in),
  blue: "#6D28D9",
  yellow: "#FFD34D",
  success: "#16A34A",
  error: "#DC2626",
  review: "#7C3AED",
};

const light = {
  ...brand,
  bg: "#F6F3FC",
  card: "#FFFFFF",
  text: "#172238",
  muted: "#727B8D",
  border: "#E6E0F2",
  chip: "#EFEAFB",
  header: brand.navy,
  headerText: "#FFFFFF",
  skeleton: "#E6EAF2",
  notVisited: "#E5E7EB",
  notVisitedText: "#4B5563",
  selectedBg: "#F3EEFC",
  accent: brand.navy, // purple text/outline; a light blue in dark mode so it stays readable
};
const dark: typeof light = {
  ...brand,
  bg: "#120E1F",
  card: "#1D1730",
  text: "#E8ECF5",
  muted: "#9AA3B5",
  border: "#2E2645",
  chip: "#2A2244",
  header: "#2A1A5E",
  headerText: "#FFFFFF",
  skeleton: "#2A2340",
  notVisited: "#2F2848",
  notVisitedText: "#C7CEDD",
  selectedBg: "#2B2150",
  accent: "#C4B5FD",
};
export type Colors = typeof light;

// The light/dark choice is worked out once at the top of the app; every text and card only reads the answer.
const DarkContext = createContext(false);
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const mode = useSettings((s) => s.theme);
  return createElement(DarkContext.Provider, { value: mode === "dark" || (mode === "system" && system === "dark") }, children);
}
export const useIsDark = (): boolean => useContext(DarkContext);
export const useColors = (): Colors => (useContext(DarkContext) ? dark : light);

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };
export const radius = { sm: 8, md: 12, lg: 16, pill: 999 };
export const font = {
  regular: "NotoSansDevanagari_400Regular",
  medium: "NotoSansDevanagari_600SemiBold",
  semibold: "NotoSansDevanagari_600SemiBold",
  bold: "NotoSansDevanagari_700Bold",
};
export const shadow = {
  shadowColor: "#0F1B3D",
  shadowOpacity: 0.06,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
  elevation: 2,
};
