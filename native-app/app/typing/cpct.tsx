import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert, BackHandler, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { BackHeader } from "@/components/BackHeader";
import { Button, Card, Chip, ErrorState, Loading, Screen, Txt } from "@/components/ui";
import { Review, Stats, TypingBar, TypingClock, TypingPad } from "@/components/TypingPad";
import { useUid } from "@/hooks/data";
import { useT } from "@/lib/i18n";
import { brand, space } from "@/lib/theme";
import { CPCT_MIN, CPCT_NEED, currentWord, fetchCpctPassages, scoreCpct, typedWords, type CpctLang } from "@/typing/cpct";
import { listTyping, paperTyping, saveTyping } from "@/typing/history";
import { formatClock, unicodeToKrutidev } from "@/typing/lib";

const LIMIT = CPCT_MIN * 60000;

/** Part 2 (English) or Part 3 (Hindi) of a CPCT paper. The clock runs like in the exam: it can't be paused. */
export default function CpctTyping() {
  const q = useLocalSearchParams<{ n: string; lang: string }>();
  const lang: CpctLang = q.lang === "hi" ? "hi" : "en";
  // Part 3 opens as a new screen, not as Part 2 with old typing in it.
  return <Part key={`${q.n}-${lang}`} n={Number(q.n) || 1} lang={lang} />;
}

function Part({ n, lang }: { n: number; lang: CpctLang }) {
  const { p } = useT();
  const uid = useUid();
  const qc = useQueryClient();
  const passages = useQuery({ queryKey: ["cpct-typing", uid, n], enabled: !!uid, queryFn: () => fetchCpctPassages(n) });
  const saved = useQuery({ queryKey: ["typing", uid], enabled: !!uid, queryFn: () => listTyping(uid!) });
  const [krutidev, setKrutidev] = useState(false);
  const [stage, setStage] = useState<"intro" | "run">("intro");
  const [result, setResult] = useState<ReturnType<typeof scoreCpct> | null>(null);
  const text = useRef("");
  const start = useRef(0);
  const words = useMemo(() => {
    const raw = passages.data?.[lang] ?? "";
    return typedWords(lang === "hi" && krutidev ? unicodeToKrutidev(raw) : raw);
  }, [krutidev, lang, passages.data]);
  const typed = useRef<string[]>([]);

  const elapsed = () => (start.current ? Math.min(LIMIT, Date.now() - start.current) : 0);
  const over = useRef(false);
  const finish = useCallback(() => {
    if (over.current) return; // time ran out while the "Submit?" box was open
    over.current = true;
    const r = scoreCpct(words, text.current, start.current ? Math.min(LIMIT, Date.now() - start.current) : LIMIT);
    setResult(r);
    if (uid && r.typed.length) {
      void saveTyping(uid, { at: Date.now(), format: lang === "en" ? "english" : krutidev ? "krutidev" : "hindi-unicode", seconds: Math.round(r.minutes * 60), net: Math.round(r.net * 10) / 10, accuracy: r.accuracy, paper: n })
        .then(() => qc.invalidateQueries({ queryKey: ["typing"] }));
    }
  }, [krutidev, lang, n, qc, uid, words]);

  const running = stage === "run" && !result;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => { if (start.current && Date.now() - start.current >= LIMIT) finish(); }, 500);
    return () => clearInterval(id);
  }, [finish, running]);

  const submit = useCallback(() => {
    if (!start.current) return router.back();
    Alert.alert(p({ hi: "यह भाग जमा करें?", en: "Submit this part?" }), p({ hi: "जमा करने के बाद आप बदलाव नहीं कर पाएँगे।", en: "You can't change your typing after you submit." }), [
      { text: p({ hi: "नहीं", en: "No" }), style: "cancel" },
      { text: p({ hi: "हाँ", en: "Yes" }), onPress: finish },
    ]);
  }, [finish, p]);
  useEffect(() => {
    if (!running) return;
    const bh = BackHandler.addEventListener("hardwareBackPress", () => { submit(); return true; });
    return () => bh.remove();
  }, [running, submit]);

  const part = lang === "en" ? p({ hi: "भाग 2: अंग्रेज़ी टाइपिंग", en: "Part 2: English typing" }) : p({ hi: "भाग 3: हिंदी टाइपिंग", en: "Part 3: Hindi typing" });
  const title = `CPCT ${p({ hi: "पेपर", en: "Paper" })} ${n} · ${part}`;
  const need = CPCT_NEED[lang];

  if (result) {
    const ok = result.net >= need;
    const both = paperTyping(saved.data ?? [], n);
    return (
      <Screen>
        <BackHeader title={p({ hi: "टाइपिंग परिणाम", en: "Typing Result" })} subtitle={title} />
        <View style={{ padding: space.lg, gap: space.lg }}>
          <Card style={{ gap: space.md }}>
            <Txt w="bold" size={17} color={ok ? brand.success : brand.error}>{ok ? p({ hi: "✅ उत्तीर्ण", en: "✅ Qualified" }) : p({ hi: "❌ अनुत्तीर्ण", en: "❌ Not qualified" })}</Txt>
            <Txt size={13} muted>{p({ hi: `न्यूनतम ${need} Net WPM चाहिए`, en: `Minimum ${need} Net WPM needed` })}</Txt>
            <Stats items={[
              ["Net WPM", result.net.toFixed(1)], ["Gross WPM", result.gross.toFixed(1)], [p({ hi: "शुद्धता", en: "Accuracy" }), `${result.accuracy.toFixed(1)}%`],
              [p({ hi: "सही शब्द", en: "Correct words" }), `${result.right}/${result.typed.length}`], [p({ hi: "गलत शब्द", en: "Wrong words" }), result.wrong], [p({ hi: "मिनट", en: "Minutes" }), result.minutes.toFixed(1)],
            ]} />
            {lang === "hi" && both.en !== undefined ? <Txt size={13} muted>{`${p({ hi: "भाग 2, अंग्रेज़ी", en: "Part 2, English" })}: ${both.en} Net WPM ${both.en >= CPCT_NEED.en ? "✅" : "❌"}`}</Txt> : null}
          </Card>
          <Card style={{ gap: 6 }}>
            <Txt w="semibold">{p({ hi: "आपकी टाइपिंग", en: "Your typing" })}</Txt>
            <Txt size={12} muted>{p({ hi: "लाल = सही शब्द, कटा हुआ = आपने जो टाइप किया", en: "Red = the right word, struck out = what you typed" })}</Txt>
            <Review words={result.typed.map((w, i) => ({ expected: words[i] ?? "", typed: w }))} krutidev={krutidev} />
          </Card>
          {lang === "en" ? <Button title={p({ hi: "अगला: भाग 3, हिंदी टाइपिंग", en: "Next: Part 3, Hindi typing" })} onPress={() => router.replace({ pathname: "/typing/cpct", params: { n, lang: "hi" } })} /> : null}
          <Button title={p({ hi: "फिर से", en: "Try again" })} kind="secondary" onPress={() => { text.current = ""; typed.current = []; start.current = 0; over.current = false; setResult(null); setStage("intro"); }} />
          <Button title={p({ hi: "सभी पेपर", en: "All papers" })} kind="ghost" onPress={() => router.replace({ pathname: "/series/[id]", params: { id: "cpct-exam" } })} />
        </View>
      </Screen>
    );
  }

  if (stage === "intro") {
    return (
      <Screen>
        <BackHeader title={title} />
        {passages.isError ? <ErrorState onRetry={() => void passages.refetch()} /> : !passages.data ? <Loading /> : (
          <Card style={{ margin: space.lg, gap: space.md }}>
            <Txt w="bold" size={17}>{part}</Txt>
            <Txt size={14}>{p({ hi: `${CPCT_MIN} मिनट। पहला अक्षर टाइप करते ही समय शुरू होगा और रुकेगा नहीं।`, en: `${CPCT_MIN} minutes. The timer starts at your first letter and does not stop.` })}</Txt>
            <Txt size={14}>{p({ hi: `उत्तीर्ण होने के लिए ${need} Net WPM चाहिए। पेस्ट बंद है।`, en: `You need ${need} Net WPM to qualify. Paste is off.` })}</Txt>
            {lang === "hi" ? (
              <View style={{ gap: 8 }}>
                <Txt w="semibold" size={14}>{p({ hi: "हिंदी फ़ॉन्ट चुनें", en: "Choose the Hindi font" })}</Txt>
                <View style={{ flexDirection: "row" }}>
                  <Chip label={p({ hi: "मंगल (Unicode)", en: "Mangal (Unicode)" })} active={!krutidev} onPress={() => setKrutidev(false)} />
                  <Chip label={p({ hi: "कृतिदेव 010", en: "Krutidev 010" })} active={krutidev} onPress={() => setKrutidev(true)} />
                </View>
                <Txt size={13} muted>{krutidev ? p({ hi: "कीबोर्ड अंग्रेज़ी में ही रखें। कृतिदेव अंग्रेज़ी के बटनों से टाइप होता है।", en: "Keep the keyboard in English. Krutidev is typed on the English keys." }) : p({ hi: "फ़ोन का हिंदी कीबोर्ड चालू करें, जैसे Gboard हिंदी।", en: "Switch the phone keyboard to Hindi, for example Gboard Hindi." })}</Txt>
              </View>
            ) : null}
            <Button title={p({ hi: "शुरू करें", en: "Start" })} onPress={() => setStage("run")} />
          </Card>
        )}
      </Screen>
    );
  }

  return (
    <Screen scroll={false}>
      <TypingBar title={title} right={<Button small kind="yellow" title={p({ hi: "जमा करें", en: "Submit" })} onPress={submit} />}>
        <TypingClock live read={() => { const left = LIMIT - elapsed(); return { time: formatClock(left), low: left < 60000, info: `${typed.current.length} ${p({ hi: "शब्द", en: "words" })}` }; }} />
      </TypingBar>
      <TypingPad
        words={words}
        krutidev={krutidev}
        onText={(v) => {
          if (!start.current) start.current = Date.now();
          text.current = v;
          typed.current = typedWords(v);
        }}
        onWork={() => {
          const at = currentWord(text.current, typed.current);
          return { at, bad: (i) => { const w = typed.current[i]; return w !== undefined && (i < at ? w !== words[i] : !words[i]?.startsWith(w)); } };
        }}
      />
    </Screen>
  );
}
