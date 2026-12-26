import React, { useCallback, useEffect, useRef, useState } from "react";
import { Alert, AppState, BackHandler, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { BackHeader } from "@/components/BackHeader";
import { Button, Card, ErrorState, Screen, Txt } from "@/components/ui";
import { Review, Stats, TypingBar, TypingClock, TypingPad } from "@/components/TypingPad";
import { useUid } from "@/hooks/data";
import { useT, type Bi } from "@/lib/i18n";
import { space } from "@/lib/theme";
import { listTyping, saveTyping } from "@/typing/history";
import { analyzeWords, formatClock, getAdapter, performanceLevel, selectPassage, TypingEngine, type Difficulty, type FormatId, type Metrics, type PassageLength, type WordRow } from "@/typing/lib";

const LEVEL: Record<ReturnType<typeof performanceLevel>, Bi> = {
  excellent: { hi: "उत्कृष्ट", en: "Excellent" }, veryGood: { hi: "बहुत अच्छा", en: "Very good" }, good: { hi: "अच्छा", en: "Good" },
  average: { hi: "औसत", en: "Average" }, needsPractice: { hi: "और अभ्यास करें", en: "Keep practising" },
};
type Done = { m: Metrics; words: { rows: WordRow[]; correct: number; incorrect: number; missed: number; extra: number } };

export default function TypingPractice() {
  const q = useLocalSearchParams<{ format: string; minutes: string; level: string; length: string }>();
  const { p } = useT();
  const uid = useUid();
  const qc = useQueryClient();
  const format: FormatId = q.format === "krutidev" || q.format === "hindi-unicode" ? q.format : "english";
  const minutes = Math.min(60, Math.max(1, Number(q.minutes) || 1));
  const [engine, setEngine] = useState<TypingEngine | null>(null);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState<Done | null>(null);
  const [failed, setFailed] = useState(false);
  const passageId = useRef("");

  const begin = useCallback(async () => {
    const recent = uid ? (await listTyping(uid)).filter((r) => r.format === format && r.passageId).slice(0, 5).map((r) => r.passageId!) : [];
    const passage = selectPassage({ formatId: format, difficulty: (q.level as Difficulty) || "easy", length: (q.length as PassageLength) || "random", durationSec: minutes * 60, recentIds: recent });
    if (!passage) return setFailed(true);
    passageId.current = passage.id;
    setPaused(false);
    setDone(null);
    setEngine(new TypingEngine({ text: passage.text, adapter: getAdapter(format), durationMs: minutes * 60000 }));
  }, [format, minutes, q.length, q.level, uid]);
  useEffect(() => { void begin(); }, [begin]);

  const finish = useCallback((e: TypingEngine) => {
    if (e.state !== "finished") e.finish("ended");
    const m = e.getMetrics();
    setDone({ m, words: analyzeWords(e.prepared, e.input, getAdapter(format)) });
    // A few letters in two seconds is not a result (same rule as the website).
    if (uid && m.elapsedMs >= 2000 && m.typedChars > 0) {
      void saveTyping(uid, { at: Date.now(), format, seconds: Math.round(m.elapsedMs / 1000), net: m.netWpm, accuracy: m.accuracy, passageId: passageId.current })
        .then(() => qc.invalidateQueries({ queryKey: ["typing"] }));
    }
  }, [format, qc, uid]);

  const running = !!engine && !done;
  useEffect(() => {
    if (!running || paused) return;
    const id = setInterval(() => { if (engine.tick().finished) finish(engine); }, 250);
    const sub = AppState.addEventListener("change", (s) => {
      if (s === "active" || engine.state !== "running") return;
      engine.pause();
      setPaused(true);
    });
    return () => { clearInterval(id); sub.remove(); };
  }, [engine, finish, paused, running]);

  const leave = useCallback(() => {
    if (!engine || engine.state === "ready") return router.back();
    Alert.alert(p({ hi: "टेस्ट खत्म करें?", en: "End the test?" }), p({ hi: "अब तक की टाइपिंग का परिणाम दिखेगा।", en: "You will see the result of what you typed so far." }), [
      { text: p({ hi: "नहीं", en: "No" }), style: "cancel" },
      { text: p({ hi: "हाँ", en: "Yes" }), onPress: () => { if (engine.state !== "finished") finish(engine); } },
    ]);
  }, [engine, finish, p]);
  useEffect(() => {
    if (!running) return;
    const bh = BackHandler.addEventListener("hardwareBackPress", () => { leave(); return true; });
    return () => bh.remove();
  }, [leave, running]);

  const title = p({ hi: "टाइपिंग अभ्यास", en: "Typing Practice" });
  if (failed) return <Screen><BackHeader title={title} /><ErrorState /></Screen>;
  if (!engine) return <Screen><BackHeader title={title} /></Screen>;

  if (done) {
    const { m, words } = done;
    const tooShort = m.elapsedMs < 2000 || !m.typedChars;
    return (
      <Screen>
        <BackHeader title={p({ hi: "टाइपिंग परिणाम", en: "Typing Result" })} />
        <View style={{ padding: space.lg, gap: space.lg }}>
          {tooShort ? <Card><Txt>{p({ hi: "टेस्ट बहुत छोटा था, इसलिए गति नहीं नापी गई।", en: "The test was too short to measure speed." })}</Txt></Card> : (
            <>
              <Card style={{ gap: space.md }}>
                <Txt w="bold" size={18}>{p(LEVEL[performanceLevel(m.netWpm, format === "english" ? "en" : "hi")])}</Txt>
                <Stats items={[
                  ["Net WPM", m.netWpm], ["Gross WPM", m.grossWpm], [p({ hi: "शुद्धता", en: "Accuracy" }), `${m.accuracy}%`],
                  [p({ hi: "सही शब्द", en: "Correct words" }), words.correct], [p({ hi: "गलत शब्द", en: "Wrong words" }), words.incorrect + words.extra], [p({ hi: "छूटे शब्द", en: "Missed words" }), words.missed],
                  [p({ hi: "गलतियाँ (अक्षर)", en: "Errors (letters)" }), m.errors], [p({ hi: "सुधारी गलतियाँ", en: "Fixed mistakes" }), m.correctedErrors], [p({ hi: "समय", en: "Time" }), formatClock(m.elapsedMs)],
                ]} />
              </Card>
              <Card style={{ gap: 6 }}>
                <Txt w="semibold">{p({ hi: "आपकी टाइपिंग", en: "Your typing" })}</Txt>
                <Txt size={12} muted>{p({ hi: "लाल = सही शब्द, कटा हुआ = आपने जो टाइप किया", en: "Red = the right word, struck out = what you typed" })}</Txt>
                <Review words={words.rows} krutidev={format === "krutidev"} />
              </Card>
            </>
          )}
          <Button title={p({ hi: "नया पैसेज", en: "New passage" })} onPress={() => void begin()} />
          <Button title={p({ hi: "वापस", en: "Back" })} kind="secondary" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  const target = engine.prepared.words;
  return (
    <Screen scroll={false}>
      <TypingBar title={title} right={
        <>
          <Button small kind="yellow" title={paused ? p({ hi: "जारी रखें", en: "Resume" }) : p({ hi: "रोकें", en: "Pause" })} onPress={() => {
            if (paused) { engine.resume(); setPaused(false); } else if (engine.state === "running") { engine.pause(); setPaused(true); }
          }} />
          <Button small kind="secondary" title={p({ hi: "खत्म करें", en: "End" })} onPress={leave} />
        </>
      }>
        <TypingClock live={!paused} read={() => {
          const m = engine.getMetrics();
          const left = engine.getRemainingMs();
          return { time: formatClock(left), low: left < 10000, info: `${m.elapsedMs >= 2000 ? m.wpm : 0} WPM · ${m.typedChars ? `${Math.round(m.accuracy)}%` : "—"}` };
        }} />
      </TypingBar>
      <TypingPad
        key={passageId.current}
        words={target.map((w) => w.text)}
        krutidev={format === "krutidev"}
        paused={paused}
        onText={(v) => {
          // A phonetic Hindi keyboard shows English letters until the word is done: wait for the Hindi word.
          if (format === "hindi-unicode" && /[A-Za-z]\S*$/.test(v)) return;
          if (engine.setInput(v).completed) finish(engine);
        }}
        onWork={() => {
          const { targetTyped, currentIndex } = engine.comparison;
          return {
            at: currentIndex,
            bad: (i) => {
              const typed = targetTyped[i];
              const units = target[i]?.units;
              if (!typed || !units) return false;
              return i === currentIndex ? typed.some((u, k) => u !== units[k]) : typed.join("") !== target[i]!.text;
            },
          };
        }}
      />
    </Screen>
  );
}
