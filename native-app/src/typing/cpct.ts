import { supabase } from "@/lib/supabase";

/** CPCT typing parts, same rules as the website's cpct/typing.html. */
export type CpctLang = "en" | "hi";
export const CPCT_MIN = 15;
export const CPCT_NEED: Record<CpctLang, number> = { en: 30, hi: 20 }; // Net WPM

export const typedWords = (text: string): string[] => text.split(/\s+/).filter(Boolean);

/** Index of the word being typed now. */
export const currentWord = (text: string, typed: string[]): number => (text && !/\s$/.test(text) ? typed.length - 1 : typed.length);

/** Gross WPM = keystrokes ÷ 5 ÷ minutes; Net WPM = Gross − wrong words ÷ minutes. */
export function scoreCpct(words: string[], text: string, elapsedMs: number) {
  const typed = typedWords(text);
  const minutes = Math.max(elapsedMs / 60000, 0.5);
  const wrong = typed.filter((w, i) => w !== words[i]).length;
  const right = typed.length - wrong;
  const gross = text.trim().length / 5 / minutes;
  return { typed, right, wrong, gross, net: Math.max(0, gross - wrong / minutes), accuracy: typed.length ? (right * 100) / typed.length : 0, minutes };
}

/** The passages are served only to a logged-in account; they are never part of the app. */
export async function fetchCpctPassages(n: number): Promise<Record<CpctLang, string>> {
  const { data, error } = await supabase.rpc("app_get_test_questions", { p_test_id: `cpct-typing-${String(n).padStart(2, "0")}` });
  if (error) throw new Error(error.message);
  const out = { en: "", hi: "" };
  for (const sec of (data ?? []) as { questions?: { en?: { q?: string }; hi?: { q?: string } }[] }[]) {
    for (const q of sec.questions ?? []) {
      if (q.en?.q) out.en = q.en.q;
      if (q.hi?.q) out.hi = q.hi.q;
    }
  }
  if (!out.en || !out.hi) throw new Error("no_passage");
  return out;
}
