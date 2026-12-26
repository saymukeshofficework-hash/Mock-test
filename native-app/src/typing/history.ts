import AsyncStorage from "@react-native-async-storage/async-storage";
import type { FormatId } from "./lib";

/** Typing results stay on this phone, per account. */
export type TypingResult = {
  at: number;
  format: FormatId;
  seconds: number;
  net: number;
  accuracy: number;
  passageId?: string;
  /** CPCT paper number, for the typing parts of a paper */
  paper?: number;
};

const MAX = 200;
const key = (uid: string) => `tth-typing-${uid}`;

export async function listTyping(uid: string): Promise<TypingResult[]> {
  try {
    const v: unknown = JSON.parse((await AsyncStorage.getItem(key(uid))) ?? "[]");
    return Array.isArray(v) ? (v as TypingResult[]) : [];
  } catch {
    return [];
  }
}

export async function saveTyping(uid: string, r: TypingResult): Promise<void> {
  await AsyncStorage.setItem(key(uid), JSON.stringify([r, ...(await listTyping(uid))].slice(0, MAX)));
}

export const wipeTyping = (uid: string) => AsyncStorage.removeItem(key(uid));

/** Latest Net WPM of each typing part of one CPCT paper. */
export function paperTyping(list: TypingResult[], n: number): { en?: number; hi?: number } {
  const of = (hindi: boolean) => list.find((r) => r.paper === n && (r.format !== "english") === hindi)?.net;
  return { en: of(false), hi: of(true) };
}
