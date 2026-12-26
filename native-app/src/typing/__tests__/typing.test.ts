import { currentWord, scoreCpct, typedWords } from "../cpct";
import { paperTyping, type TypingResult } from "../history";
import { analyzeWords, getAdapter, selectPassage, TypingEngine, unicodeToKrutidev } from "../lib";

jest.mock("@/lib/supabase", () => ({ supabase: {} }));
jest.mock("@react-native-async-storage/async-storage", () => ({}));

describe("typing practice", () => {
  test("speed, accuracy and finish", () => {
    let now = 0;
    const e = new TypingEngine({ text: "the quick brown fox", adapter: getAdapter("english"), durationMs: 60000, now: () => now });
    e.setInput("the quikc ");
    now = 30000;
    expect(e.getMetrics()).toMatchObject({ errors: 2, typedChars: 10, grossWpm: 4 });
    expect(analyzeWords(e.prepared, e.input, getAdapter("english"))).toMatchObject({ correct: 1, incorrect: 1 });
    expect(e.setInput("the quick brown fox").completed).toBe(true);
  });
  test("Hindi typed as क + ़ equals क़, and every format has long enough passages", () => {
    const e = new TypingEngine({ text: "क़लम शिक्षा", adapter: getAdapter("hindi-unicode"), durationMs: 60000 });
    expect(e.setInput("\u0958लम शिक्षा").completed).toBe(true);
    for (const formatId of ["english", "hindi-unicode", "krutidev"] as const) {
      expect(selectPassage({ formatId, difficulty: "exam", length: "random", durationSec: 900 })!.text.length).toBeGreaterThan(1500);
    }
    expect(unicodeToKrutidev("शिक्षा")).toBe("f'k{kk");
  });
});

describe("CPCT typing", () => {
  test("Net WPM like the website: gross minus wrong words per minute", () => {
    const words = typedWords("one two three four five");
    const r = scoreCpct(words, "one twa three ", 60000);
    expect(r).toMatchObject({ right: 2, wrong: 1, minutes: 1 });
    expect(r.gross).toBeCloseTo(2.6);
    expect(r.net).toBeCloseTo(1.6);
    expect(currentWord("one tw", ["one", "tw"])).toBe(1);
    expect(currentWord("one two ", ["one", "two"])).toBe(2);
  });
  test("latest result of each part of a paper", () => {
    const r = (paper: number, format: TypingResult["format"], net: number): TypingResult => ({ at: 1, format, seconds: 900, net, accuracy: 90, paper });
    expect(paperTyping([r(2, "english", 9), r(1, "krutidev", 21), r(1, "english", 31), r(1, "english", 25)], 1)).toEqual({ en: 31, hi: 21 });
  });
});
