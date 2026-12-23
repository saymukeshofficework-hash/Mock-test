import type { Lang } from "@/store/settings";

// Hindi/English date formatting is slow on Android phones, and the same few dates are shown again and again,
// so each formatted text is worked out once.
const cache = new Map<string, string>();
type Style = "full" | "weekday" | "weekdayNarrow" | "month";
const OPTIONS: Record<Style, Intl.DateTimeFormatOptions> = {
  full: { day: "numeric", month: "short", year: "numeric" },
  weekday: { weekday: "short" },
  weekdayNarrow: { weekday: "narrow" },
  month: { month: "short" },
};

/** Text for a day given as YYYY-MM-DD. */
export function dayText(day: string, lang: Lang, style: Style): string {
  const k = `${style}|${lang}|${day}`;
  const hit = cache.get(k);
  if (hit !== undefined) return hit;
  const d = new Date(`${day}T00:00:00`);
  const out = Number.isNaN(d.getTime()) ? day : d.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", OPTIONS[style]);
  cache.set(k, out);
  return out;
}

export const formatDay = (day: string, lang: Lang) => dayText(day, lang, "full");
