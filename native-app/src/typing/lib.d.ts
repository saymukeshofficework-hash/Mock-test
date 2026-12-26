export type FormatId = "english" | "hindi-unicode" | "krutidev";
export type Difficulty = "easy" | "medium" | "hard" | "exam";
export type PassageLength = "random" | "short" | "medium" | "long";
export type Passage = { id: string; ids: string[]; title: string; difficulty: Difficulty; text: string; unicodeText?: string };
export type Metrics = {
  wpm: number; grossWpm: number; netWpm: number; cpm: number; accuracy: number; errors: number;
  typedChars: number; correctedErrors: number; elapsedMs: number; progress: number;
};
export type Adapter = { id: string; lang: "en" | "hi"; normalize(text: string): string };
export type Comparison = { targetTyped: (string[] | undefined)[]; currentIndex: number };

export class TypingEngine {
  constructor(o: { text: string; adapter: Adapter; durationMs: number; now?: () => number });
  state: "ready" | "running" | "paused" | "finished";
  input: string;
  prepared: { text: string; words: { text: string; units: string[] }[] };
  comparison: Comparison;
  endReason: "time" | "completed" | "ended" | null;
  pause(): void;
  resume(): void;
  finish(reason?: "time" | "completed" | "ended"): unknown;
  tick(): { finished: boolean };
  getRemainingMs(): number;
  setInput(value: string): { accepted: boolean; completed: boolean };
  getMetrics(): Metrics;
}
export function getAdapter(id: FormatId): Adapter;
export type WordRow = { type: "correct" | "incorrect" | "missed" | "extra"; expected: string; typed: string };
export function analyzeWords(prepared: TypingEngine["prepared"], typed: string, adapter: Adapter): { rows: WordRow[]; correct: number; incorrect: number; missed: number; extra: number };
export function performanceLevel(netWpm: number, lang: "en" | "hi"): "excellent" | "veryGood" | "good" | "average" | "needsPractice";
export function formatClock(ms: number): string;
export function unicodeToKrutidev(text: string): string;
export function selectPassage(o: { formatId: FormatId; difficulty: Difficulty; length: PassageLength; durationSec: number; recentIds?: string[] }): Passage | null;
