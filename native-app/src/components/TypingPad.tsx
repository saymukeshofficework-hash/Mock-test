import React, { memo, useEffect, useMemo, useRef, useState } from "react";
import { Alert, KeyboardAvoidingView, ScrollView, TextInput, View } from "react-native";
import { useFonts } from "expo-font";
import { useKeepAwake } from "expo-keep-awake";
import { Chip, Loading, Txt } from "@/components/ui";
import { useT, type Bi } from "@/lib/i18n";
import { brand, font, radius, space, useColors } from "@/lib/theme";
import { useExternalKeyboard } from "@/typing/keyboard";
import type { FormatId } from "@/typing/lib";

const KRUTIDEV = "TTHKrutidev";
/** Kruti Dev draws Hindi on English keys, so its passages need their own font (Noto Sans Devanagari based, OFL). */
export const useKrutidev = (): boolean => useFonts({ [KRUTIDEV]: require("../../assets/fonts/tth-krutidev.ttf") })[0];

const PAGE = 15; // words shown as one block; finished blocks leave the screen, so the line to type is always at the top
const PASTE = 25; // more characters than this at once is a paste, not typing

/** Rest of the passage: drawn once per block, not on every key. */
const Rest = memo(function Rest({ text, family, size }: { text: string; family: string; size: number }) {
  return <Txt size={size} muted style={{ fontFamily: family, lineHeight: size * 1.6 }}>{text}</Txt>;
});

/**
 * Passage and typing box shared by typing practice and the CPCT typing parts.
 * `onText` gets the whole typed text and says which word is next and which words of a block are wrong.
 */
export function TypingPad({ words, krutidev, paused, onText, onWork }: {
  words: string[];
  krutidev: boolean;
  paused?: boolean;
  onText: (text: string) => void;
  /** Word being typed now and whether word i is wrong, for the last text given to onText. */
  onWork: () => { at: number; bad: (i: number) => boolean };
}) {
  useKeepAwake();
  const { p } = useT();
  const c = useColors();
  const fontReady = useKrutidev();
  const external = useExternalKeyboard((s) => s.external);
  const input = useRef<TextInput>(null);
  const scroll = useRef<ScrollView>(null);
  const text = useRef("");
  const [reset, setReset] = useState(0);
  const [view, setView] = useState(() => ({ at: 0, bad: "" }));

  const page = Math.floor(Math.min(view.at, words.length - 1) / PAGE);
  const from = page * PAGE;
  const rest = useMemo(() => words.slice((page + 1) * PAGE).join(" "), [words, page]);
  useEffect(() => { scroll.current?.scrollTo({ y: 0, animated: false }); }, [page]);
  useEffect(() => { if (paused) input.current?.blur(); }, [paused]);

  const before = useMemo(() => (reset ? text.current : ""), [reset]);
  const change = (v: string) => {
    if (v.length - text.current.length > PASTE) {
      setReset((n) => n + 1); // a fresh box holding the text from before the paste
      Alert.alert(p({ hi: "पेस्ट बंद है। पैसेज खुद टाइप करें।", en: "Paste is off. Please type the passage." }));
      return;
    }
    text.current = v;
    onText(v);
    const { at, bad } = onWork();
    const start = Math.floor(Math.min(at, words.length - 1) / PAGE) * PAGE;
    let marks = "";
    for (let i = start; i < Math.min(start + PAGE, at + 1); i++) marks += bad(i) ? "1" : "0";
    // Most keys change nothing in the passage, so nothing is drawn again for them.
    setView((o) => (o.at === at && o.bad === marks ? o : { at, bad: marks }));
  };

  if (krutidev && !fontReady) return <Loading />;
  const family = krutidev ? KRUTIDEV : font.regular;
  const size = krutidev ? 22 : 18;
  // Neighbouring words that look the same share one piece of text.
  const runs: { k: string; words: string[] }[] = [];
  words.slice(from, from + PAGE).forEach((w, i) => {
    const wrong = view.bad[i] === "1";
    const k = from + i === view.at ? (wrong ? "curBad" : "cur") : from + i > view.at ? "next" : wrong ? "bad" : "done";
    const last = runs[runs.length - 1];
    if (last && last.k === k) last.words.push(w);
    else runs.push({ k, words: [w] });
  });
  const look: Record<string, object> = {
    done: { color: brand.success },
    bad: { color: brand.error, textDecorationLine: "underline" },
    cur: { backgroundColor: "#FFF200", color: "#1A1AFF" },
    curBad: { backgroundColor: "#FFF200", color: "#D00000", textDecorationLine: "underline" },
    next: {},
  };
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
      <ScrollView ref={scroll} style={{ flex: 1, margin: space.sm, marginBottom: 0, backgroundColor: c.card, borderRadius: radius.sm, borderWidth: 1, borderColor: c.border }} contentContainerStyle={{ padding: space.md, gap: 4 }} keyboardShouldPersistTaps="always">
        <Txt size={size} style={{ fontFamily: family, lineHeight: size * 1.6 }}>
          {runs.map((r, i) => <React.Fragment key={i}>{i ? " " : ""}<Txt size={size} style={[{ fontFamily: family, lineHeight: size * 1.6 }, look[r.k]]}>{r.words.join(" ")}</Txt></React.Fragment>)}
        </Txt>
        {rest ? <Rest text={rest} family={family} size={size} /> : null}
      </ScrollView>
      <View style={{ padding: space.sm }}>
        <TextInput
          key={reset}
          ref={input}
          defaultValue={before}
          testID="typing-box"
          accessibilityLabel={p({ hi: "टाइपिंग बॉक्स", en: "Typing box" })}
          multiline
          editable={!paused}
          autoFocus={external}
          showSoftInputOnFocus={!external}
          onChangeText={change}
          placeholder={p({ hi: "यहाँ टाइप करें", en: "Type here" })}
          placeholderTextColor={c.muted}
          autoCorrect={false}
          spellCheck={false}
          autoCapitalize="none"
          autoComplete="off"
          importantForAutofill="no"
          contextMenuHidden
          submitBehavior="submit"
          textAlignVertical="top"
          maxFontSizeMultiplier={1.4}
          style={{ height: 92, backgroundColor: c.card, color: c.text, borderColor: brand.navy, borderWidth: 1.5, borderRadius: radius.sm, paddingHorizontal: space.md, paddingVertical: 8, fontSize: size, fontFamily: krutidev && text.current === "" ? undefined : family }}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const TIPS: Record<"phone" | "external", Record<FormatId, Bi>> = {
  phone: {
    english: { hi: "फ़ोन का अंग्रेज़ी कीबोर्ड चालू रखें।", en: "Keep the phone keyboard in English." },
    "hindi-unicode": { hi: "फ़ोन का हिंदी कीबोर्ड चालू करें, जैसे Gboard हिंदी।", en: "Switch the phone keyboard to Hindi, for example Gboard Hindi." },
    krutidev: { hi: "कीबोर्ड अंग्रेज़ी में ही रखें। कृतिदेव अंग्रेज़ी के बटनों से टाइप होता है।", en: "Keep the keyboard in English. Krutidev is typed on the English keys." },
  },
  external: {
    english: { hi: "कीबोर्ड को USB या Bluetooth से जोड़ें। फ़ोन का कीबोर्ड नहीं खुलेगा।", en: "Connect the keyboard by USB or Bluetooth. The phone keyboard will not open." },
    "hindi-unicode": { hi: "फ़ोन की Settings में Physical keyboard का लेआउट हिंदी चुनें। फ़ोन का कीबोर्ड नहीं खुलेगा।", en: "In the phone's Settings, set the Physical keyboard layout to Hindi. The phone keyboard will not open." },
    krutidev: { hi: "कीबोर्ड का लेआउट अंग्रेज़ी ही रखें। फ़ोन का कीबोर्ड नहीं खुलेगा।", en: "Keep the keyboard layout in English. The phone keyboard will not open." },
  },
};

/** Phone keyboard or an external one, with what to set up for the chosen script. */
export function KeyboardChoice({ format }: { format: FormatId }) {
  const { p } = useT();
  const { external, setExternal } = useExternalKeyboard();
  return (
    <View style={{ gap: 6 }}>
      <Txt w="semibold" size={14}>{p({ hi: "कीबोर्ड", en: "Keyboard" })}</Txt>
      <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 8 }}>
        <Chip label={p({ hi: "फ़ोन का", en: "Phone" })} active={!external} onPress={() => setExternal(false)} />
        <Chip label={p({ hi: "बाहरी (USB / Bluetooth)", en: "External (USB / Bluetooth)" })} active={external} onPress={() => setExternal(true)} />
      </View>
      <Txt size={13} muted>{p(TIPS[external ? "external" : "phone"][format])}</Txt>
    </View>
  );
}

/** Time left and live numbers; redraws itself, so the passage stays still. */
export function TypingClock({ read, live }: { read: () => { time: string; low: boolean; info: string }; live: boolean }) {
  const [v, setV] = useState(read);
  const latest = useRef(read);
  useEffect(() => { latest.current = read; });
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setV(latest.current()), 300);
    return () => clearInterval(id);
  }, [live]);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: space.md, flex: 1 }}>
      <Txt w="bold" size={19} color={v.low ? brand.yellow : "#fff"}>{v.time}</Txt>
      <Txt size={12} color="rgba(255,255,255,0.85)" numberOfLines={1} style={{ flex: 1 }}>{v.info}</Txt>
    </View>
  );
}

/** Purple bar above the passage. */
export function TypingBar({ title, children, right }: { title: string; children: React.ReactNode; right: React.ReactNode }) {
  const c = useColors();
  return (
    <View style={{ backgroundColor: c.header, paddingHorizontal: space.md, paddingVertical: 6 }}>
      <Txt w="semibold" size={12} color="rgba(255,255,255,0.9)" numberOfLines={1}>{title}</Txt>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>{children}{right}</View>
    </View>
  );
}

export function Stats({ items }: { items: [string, string | number][] }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
      {items.map(([label, value]) => (
        <View key={label} style={{ flexGrow: 1, flexBasis: "30%", backgroundColor: c.chip, borderRadius: radius.md, padding: space.md }}>
          <Txt w="bold" size={18} color={c.accent}>{String(value)}</Txt>
          <Txt size={12} muted>{label}</Txt>
        </View>
      ))}
    </View>
  );
}

export type ReviewWord = { expected: string; typed: string };
/** Typed text with every wrong word: right word in red, what was typed after it. */
export function Review({ words, krutidev }: { words: ReviewWord[]; krutidev: boolean }) {
  const ready = useKrutidev();
  const fam = { fontFamily: krutidev && ready ? KRUTIDEV : font.regular };
  const size = krutidev ? 20 : 15;
  if (!words.length) return <Txt muted>—</Txt>;
  return (
    <Txt size={size} style={[fam, { lineHeight: size * 1.7 }]}>
      {words.map((w, i) => w.expected === w.typed ? `${w.typed} ` : (
        <Txt key={i} size={size} color={brand.error} style={fam}>
          {w.expected || w.typed}
          {w.expected && w.typed ? <Txt size={size - 3} muted style={[fam, { textDecorationLine: "line-through" }]}>{` ${w.typed}`}</Txt> : null}
          {" "}
        </Txt>
      ))}
    </Txt>
  );
}
