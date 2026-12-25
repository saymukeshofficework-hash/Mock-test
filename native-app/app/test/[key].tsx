import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Alert, AppState, BackHandler, Linking, Modal, Pressable, ScrollView, View } from "react-native";
import { router, useLocalSearchParams, useNavigation } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQueryClient } from "@tanstack/react-query";
import { useKeepAwake } from "expo-keep-awake";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Bookmark, BookmarkCheck, Flag, Grid3x3, Clock, X } from "@/components/icons";
import { Button, Card, ErrorState, Loading, Txt } from "@/components/ui";
import { RichText } from "@/components/RichText";
import { PaletteModal, qState } from "@/components/Palette";
import { parseTestKey } from "@/data/catalog";
import { useT, pick } from "@/lib/i18n";
import { brand, radius, space, useColors } from "@/lib/theme";
import { useCtx } from "@/store/auth";
import { useSettings, type Lang } from "@/store/settings";
import { fetchTest, type FetchResult } from "@/services/tests";
import { createAttempt, discardAttempt, inProgressFor, saveProgress, type Attempt } from "@/services/attempts";
import { bookmarkedIndexes, loadTest, removeBookmark, saveBookmark, saveTest } from "@/services/offline";
import { resyncFor } from "@/services/notifications";
import { submitAttempt } from "@/services/submit";
import { partAt, wrongMarks } from "@/engine/scoring";
import { markingText } from "@/lib/marking";
import { LINKS } from "@/lib/config";
import type { NTest } from "@/engine/types";

const L = ["A", "B", "C", "D", "E", "F"];

export default function TestScreen() {
  const { key, q: qParam } = useLocalSearchParams<{ key: string; q?: string }>();
  const parsed = parseTestKey(String(key));
  const ctx = useCtx();
  const { t } = useT();
  const [load, setLoad] = useState<FetchResult | null>(null);
  const [existing, setExisting] = useState<Attempt | null>(null);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const uid = ctx?.userId;

  const doLoad = useCallback(async () => {
    if (!parsed) return;
    setLoad(null);
    try {
      const [res, prev] = await Promise.all([fetchTest(parsed.series, parsed.n, ctx), uid ? inProgressFor(uid, String(key)) : Promise.resolve(null)]);
      // 76: the test changed (questions added/removed) since this attempt was saved: answers would not match
      if (prev && res.status === "ok" && prev.q_count !== res.test.questions.length) {
        await discardAttempt(prev.id);
        setExisting(null);
        Alert.alert(t("testChanged"));
      } else setExisting(prev);
      setLoad(res);
    } catch (e) {
      // 72: storage or secure-key error: show the error with Retry instead of loading forever
      setLoad({ status: "error", message: e instanceof Error ? e.message : String(e) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, uid]);
  useEffect(() => { void doLoad(); }, [doLoad]);

  if (!parsed) return <Shell><ErrorState message={t("notFound")} /></Shell>;
  if (!load) return <Shell><Loading /></Shell>;
  if (load.status !== "ok") {
    const msg = load.status === "offline" ? t("offlineNoCopy") : load.status === "login" ? t("login") : t("loadError");
    return <Shell><ErrorState message={msg} onRetry={doLoad} /></Shell>;
  }
  if (!attempt) {
    return (
      <Instructions
        test={load.test}
        offline={!!load.offline}
        existing={existing}
        onStart={async (resume) => {
          if (!uid) return;
          if (resume && existing) return setAttempt(existing);
          if (existing) await discardAttempt(existing.id);
          // 60: keep the answer key an earlier attempt of this same test got, so its Solutions stay
          const keyed = load.test.key_ ? null : await loadTest(uid, String(key), true).catch(() => null);
          const keep = keyed?.key_ && keyed.key_.a.length === load.test.questions.length ? { ...load.test, key_: keyed.key_ } : load.test;
          await saveTest(uid, keep, "session"); // encrypted copy for crash recovery / offline submit
          setAttempt(await createAttempt({ user_id: uid, test_key: String(key), series_id: parsed.series.id, n: parsed.n, total_sec: load.test.minutes * 60, q_count: load.test.questions.length, title: pick(load.test.title, "hi") || pick(load.test.title, "en") }));
        }}
      />
    );
  }
  const startAt = qParam !== undefined && Number.isInteger(Number(qParam)) ? Math.max(0, Math.min(load.test.questions.length - 1, Number(qParam))) : null;
  return <Engine test={load.test} initial={startAt !== null && !existing ? { ...attempt, current: startAt } : attempt} />;
}

function Shell({ children }: { children: React.ReactNode }) {
  const c = useColors();
  const { t } = useT();
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <View style={{ flexDirection: "row", justifyContent: "flex-end", padding: space.md }}>
        <Pressable onPress={() => router.back()} accessibilityLabel={t("back")} hitSlop={10}><X color={c.text} size={24} /></Pressable>
      </View>
      {children}
    </SafeAreaView>
  );
}

function Instructions({ test, offline, existing, onStart }: { test: NTest; offline: boolean; existing: Attempt | null; onStart: (resume: boolean) => Promise<unknown> | void }) {
  const { t, p, lang } = useT();
  const [busy, setBusy] = useState(false);
  const go = (resume: boolean) => {
    setBusy(true);
    Promise.resolve(onStart(resume)).catch(() => { setBusy(false); Alert.alert(t("loadError")); });
  };
  const lines = [
    `${test.questions.length} ${t("questions")} · ${test.minutes} ${t("minutes")} · ${test.sections.length} ${t("sectionsLower")}`,
    markingText(test.scoring, lang, test.marks),
    ...(test.parts ? [`${test.parts.length} ${t("parts")} × ${test.minutes / test.parts.length} ${t("minutes")}${lang === "hi" ? "।" : "."} ${t("partNoReturn")}`] : []),
    t("instr1"), t("instr2"), t("instr3"), t("instr4"),
  ];
  return (
    <Shell>
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.md }}>
        <Txt w="bold" size={20}>{p(test.title)}</Txt>
        {offline ? <Txt color={brand.review} size={13}>{t("usingOffline")}</Txt> : null}
        <Card style={{ gap: space.sm }}>
          <Txt w="semibold">{t("instructions")}</Txt>
          {lines.map((l, i) => <Txt key={i} size={14}>{`• ${l}`}</Txt>)}
        </Card>
        <Card style={{ gap: 4 }}>
          <Txt w="semibold">{t("sections")}</Txt>
          {test.sections.map((s, i) => (
            <Txt key={i} size={14} muted>{`${i + 1}. ${p(s.name) || "—"} (${test.questions.filter((q) => q.section === i).length})`}</Txt>
          ))}
        </Card>
        {existing ? (
          <>
            <Button title={`${t("resume")} (${existing.answers.filter((a) => a !== null).length}/${existing.q_count})`} onPress={() => go(true)} loading={busy} />
            <Button title={t("startOver")} kind="secondary" onPress={() => Alert.alert(t("startOver"), t("startOverMsg"), [{ text: t("cancel"), style: "cancel" }, { text: t("startOver"), style: "destructive", onPress: () => go(false) }])} />
          </>
        ) : (
          <Button title={t("startTest")} onPress={() => go(false)} loading={busy} />
        )}
      </ScrollView>
    </Shell>
  );
}

function fmt(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return `${h ? `${h}:` : ""}${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

/** Seconds left, updated each second. Used only by the small clock texts, so the question itself is not redrawn. */
function useSecondsLeft(endAt: React.RefObject<number>, later = 0) {
  const [left, setLeft] = useState(() => (endAt.current - Date.now()) / 1000);
  useEffect(() => {
    const id = setInterval(() => { if (AppState.currentState === "active") setLeft((endAt.current - Date.now()) / 1000); }, 1000);
    return () => clearInterval(id);
  }, [endAt]);
  return Math.max(0, left - later);
}
/** later: seconds that belong to parts still to come, so the pill shows the running part's own time. */
function TimerPill({ endAt, later = 0, warnAt = 300 }: { endAt: React.RefObject<number>; later?: number; warnAt?: number }) {
  const { t } = useT();
  const remaining = useSecondsLeft(endAt, later);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: remaining < warnAt ? brand.error : "rgba(255,255,255,0.15)", paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.sm }} accessibilityLabel={`${t("timeLeft")} ${fmt(remaining)}`}>
      <Clock color="#fff" size={14} />
      <Txt w="bold" size={13} color="#fff">{fmt(remaining)}</Txt>
    </View>
  );
}
function TimeLeftText({ endAt }: { endAt: React.RefObject<number> }) {
  const { t } = useT();
  return <Txt>{`${t("timeLeft")}: ${fmt(useSecondsLeft(endAt))}`}</Txt>;
}

/** One answer option; redrawn only when its text or selection changes. */
const OptionRow = memo(function OptionRow({ q, i, value, sel, onChoose }: { q: number; i: number; value: string; sel: boolean; onChoose: (q: number, o: number) => void }) {
  const c = useColors();
  return (
    <Pressable onPress={() => onChoose(q, i)} accessibilityRole="radio" accessibilityState={{ selected: sel }}
      style={{ flexDirection: "row", alignItems: "center", gap: space.md, padding: space.md, borderRadius: radius.md, borderWidth: 2, borderColor: sel ? c.accent : c.border, backgroundColor: sel ? c.selectedBg : c.card, minHeight: 52 }}>
      <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: sel ? brand.navy : c.chip, alignItems: "center", justifyContent: "center" }}>
        <Txt w="bold" size={13} color={sel ? "#fff" : c.text}>{L[i] ?? i + 1}</Txt>
      </View>
      <View style={{ flex: 1 }}><RichText value={value} size={15} maxSvgWidth={220} /></View>
    </Pressable>
  );
});

function Engine({ test, initial }: { test: NTest; initial: Attempt }) {
  useKeepAwake();
  const { t, p } = useT();
  const c = useColors();
  const qc = useQueryClient();
  const navigation = useNavigation();
  const appLang = useSettings((s) => s.lang);
  const [lang, setLangState] = useState<Lang>(appLang);
  // 55: the language picked inside this attempt is kept when the test is resumed
  const langKey = `tth-tlang-${initial.id}`;
  useEffect(() => { void AsyncStorage.getItem(langKey).then((v) => { if (v === "hi" || v === "en") setLangState(v); }).catch(() => undefined); }, [langKey]);
  const setLang = (l: Lang) => { setLangState(l); void AsyncStorage.setItem(langKey, l).catch(() => undefined); };
  // Timed parts (SSC): which one is running follows from the time left, so resume needs nothing extra saved.
  const partCount = test.parts?.length ?? 1;
  const partSec = initial.total_sec / partCount;
  const [part, setPart] = useState(() => partAt(partCount, initial.total_sec, initial.remaining_sec));
  const partRef = useRef(part);
  const partSections = test.parts?.[part];
  const rangeOf = useCallback((k: number): [number, number] => {
    const secs = test.parts?.[k];
    if (!secs) return [0, test.questions.length - 1];
    const idx = test.questions.flatMap((x, i) => (secs.includes(x.section) ? [i] : []));
    return [idx[0] ?? 0, idx[idx.length - 1] ?? test.questions.length - 1];
  }, [test]);
  const [first, last] = useMemo(() => rangeOf(part), [rangeOf, part]);
  const lastPart = part === partCount - 1;
  const [startCur] = useState(() => Math.max(first, Math.min(initial.current, last)));
  const [cur, setCur] = useState(startCur);
  const [answers, setAnswers] = useState(initial.answers);
  const [marked, setMarked] = useState(initial.marked);
  const [visited, setVisited] = useState(() => { const v = [...initial.visited]; v[startCur] = true; return v; });
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookmarks, setBookmarks] = useState<Set<number>>(new Set());
  const endAt = useRef(Date.now() + initial.remaining_sec * 1000);
  const done = useRef(false);
  const sending = useRef(false);
  const autoFailed = useRef(false);
  const bmBusy = useRef(false);
  const latest = useRef({ cur, answers, marked, visited });
  latest.current = { cur, answers, marked, visited };

  useEffect(() => { void bookmarkedIndexes(initial.user_id, initial.test_key).then(setBookmarks); }, [initial.user_id, initial.test_key]);
  // 45: Home and series pages show this test as in progress right away
  useEffect(() => { void qc.invalidateQueries({ queryKey: ["attempts"] }); }, [qc]);

  // While the app is in the background the clock is paused; this is when it was left.
  const leftAt = useRef<number | null>(null);
  const persist = useCallback(() => {
    const s = latest.current;
    if (done.current) return;
    // 24: time spent in the background is not counted, even if Android closes the app there
    const now = leftAt.current ?? Date.now();
    void saveProgress({ id: initial.id, remaining_sec: Math.max(0, (endAt.current - now) / 1000), current: s.cur, answers: s.answers, marked: s.marked, visited: s.visited });
  }, [initial.id]);

  const submit = useCallback(async (auto: boolean) => {
    if (done.current) return;
    done.current = true;
    sending.current = true;
    setSubmitting(true);
    setConfirmOpen(false);
    setPaletteOpen(false);
    const rem = auto ? 0 : Math.max(0, (endAt.current - Date.now()) / 1000);
    const s = latest.current;
    try {
      await saveProgress({ id: initial.id, remaining_sec: rem, current: s.cur, answers: s.answers, marked: s.marked, visited: s.visited });
      const out = await submitAttempt({ ...initial, answers: s.answers }, test, rem);
      void qc.invalidateQueries({ queryKey: ["attempts"] });
      void resyncFor(initial.user_id); // 27: no "continue your test" reminder for a finished test
      if (auto) Alert.alert(t("timeUp"));
      router.replace({ pathname: "/result/[id]", params: { id: initial.id, queued: out.kind === "queued" ? "1" : "0" } });
    } catch {
      // Answers are saved on the phone; let the student try again instead of a spinner that never ends.
      done.current = false;
      sending.current = false;
      setSubmitting(false);
      // 43: one message; the timer does not try again every second
      if (auto) autoFailed.current = true;
      Alert.alert(auto ? t("autoSubmitFailed") : t("loadError"));
    }
  }, [initial, test, qc, t]);

  /** Opens part k at its first question. */
  const enterPart = useCallback((k: number) => {
    partRef.current = k;
    const n = rangeOf(k)[0];
    const nv = latest.current.visited.map((x, i) => (i === n ? true : x));
    latest.current = { ...latest.current, cur: n, visited: nv };
    setPart(k);
    setCur(n);
    setVisited(nv);
    setPaletteOpen(false);
    persist();
  }, [persist, rangeOf]);
  /** Student ends a part early: its unused time is given up, as on the website. */
  const finishPart = () => {
    const from = partRef.current;
    setPaletteOpen(false);
    Alert.alert(t("partFinish"), t("partFinishMsg"), [
      { text: t("cancel"), style: "cancel" },
      { text: t("partFinish"), onPress: () => {
        if (partRef.current !== from) return; // its time ran out while the question was open
        endAt.current = Date.now() + (initial.total_sec - (from + 1) * partSec) * 1000;
        enterPart(from + 1);
      } },
    ]);
  };

  // Timer from an absolute end time, so it stays accurate when the JS thread is busy.
  useEffect(() => {
    const id = setInterval(() => {
      // Android can keep JS timers running in the background: don't count down or auto-submit then.
      if (AppState.currentState !== "active") return;
      const left = (endAt.current - Date.now()) / 1000;
      if (left <= 0 && !autoFailed.current) void submit(true);
      else if (left > 0 && !done.current) {
        const k = partAt(partCount, initial.total_sec, left);
        if (k > partRef.current) enterPart(k);
      }
    }, 1000);
    const save = setInterval(() => { if (AppState.currentState === "active") persist(); }, 5000);
    return () => { clearInterval(id); clearInterval(save); };
  }, [persist, submit, enterPart, partCount, initial.total_sec]);

  // The clock pauses while the app is in the background or closed, and resumes from the saved time.
  useEffect(() => {
    const sub = AppState.addEventListener("change", (st) => {
      if (st !== "active") { leftAt.current ??= Date.now(); persist(); }
      else if (leftAt.current) { endAt.current += Date.now() - leftAt.current; leftAt.current = null; }
    });
    return () => sub.remove();
  }, [persist]);

  // Exit protection: back button and swipe ask first; answers are already saved.
  useEffect(() => {
    const ask = () => {
      if (sending.current) return true; // submitting: back does nothing until the result opens
      Alert.alert(t("exitTest"), t("exitTestMsg"), [
        { text: t("stay"), style: "cancel" },
        { text: t("leave"), style: "destructive", onPress: () => { persist(); done.current = true; void qc.invalidateQueries({ queryKey: ["attempts"] }); router.back(); } },
      ]);
      return true;
    };
    const bh = BackHandler.addEventListener("hardwareBackPress", ask);
    const unsub = navigation.addListener("beforeRemove", (e) => {
      if (done.current) return;
      e.preventDefault();
      ask();
    });
    return () => { bh.remove(); unsub(); };
  }, [navigation, persist, t, qc]);

  // Each question opens from its top, not from where the last one was scrolled to.
  const scroller = useRef<ScrollView>(null);
  useEffect(() => { scroller.current?.scrollTo({ y: 0, animated: false }); }, [cur]);

  const q = test.questions[cur]!;
  // The subject strip keeps the running subject's name in view.
  const tabs = useRef<ScrollView>(null);
  const tabX = useRef<number[]>([]);
  useEffect(() => {
    const id = setTimeout(() => tabs.current?.scrollTo({ x: Math.max(0, (tabX.current[q.section] ?? 0) - space.lg), animated: true }), 50);
    return () => clearTimeout(id);
  }, [q.section, lang]);
  const states = useMemo(() => test.questions.map((_, i) => qState(answers[i] !== null && answers[i] !== undefined, !!visited[i], !!marked[i])), [answers, visited, marked, test.questions]);
  const counts = useMemo(() => ({
    answered: answers.filter((a) => a !== null && a !== undefined).length,
    marked: marked.filter(Boolean).length,
    notVisited: visited.filter((v) => !v).length,
  }), [answers, marked, visited]);

  const go = (i: number) => {
    const n = Math.max(first, Math.min(last, i));
    const v = latest.current.visited;
    const nv = v[n] ? v : v.map((x, k) => (k === n ? true : x));
    latest.current = { ...latest.current, cur: n, visited: nv };
    setCur(n);
    setVisited(nv);
    persist();
  };
  const setAns = useCallback((i: number, val: number | null) => {
    const x = [...latest.current.answers];
    x[i] = val;
    latest.current = { ...latest.current, answers: x };
    setAnswers(x);
    persist();
  }, [persist]);
  const setMark = (val: boolean) => {
    const x = [...latest.current.marked];
    x[cur] = val;
    latest.current = { ...latest.current, marked: x };
    setMarked(x);
    persist();
  };
  const clear = () => setAns(cur, null);
  const toggleMark = () => setMark(!latest.current.marked[cur]);
  const markAndNext = () => {
    setMark(true);
    // 57: on the last question there is no "next": open the palette so the student sees the mark
    if (cur >= last) setPaletteOpen(true);
    else go(cur + 1);
  };
  const toggleBookmark = async () => {
    if (bmBusy.current) return; // 74: a quick double tap is one toggle
    bmBusy.current = true;
    try {
      const has = bookmarks.has(cur);
      if (has) await removeBookmark(initial.user_id, initial.test_key, cur);
      else await saveBookmark(initial.user_id, initial.test_key, cur, { title: test.title, section: test.sections[q.section]?.name, q: q.q, options: q.options, passage: q.passage, figure: q.figure, n: cur + 1 });
      setBookmarks((b) => { const x = new Set(b); if (has) x.delete(cur); else x.add(cur); return x; });
      void qc.invalidateQueries({ queryKey: ["q-bm"] }); // 54: Bookmarks list shows it at once
    } finally {
      bmBusy.current = false;
    }
  };
  const report = () => {
    const text = `Question report / प्रश्न रिपोर्ट\n${pick(test.title, "en")}\nQ${cur + 1}`;
    Alert.alert(t("report"), t("reportMsg"), [
      { text: t("cancel"), style: "cancel" },
      { text: "WhatsApp", onPress: () => void Linking.openURL(`${LINKS.whatsapp}?text=${encodeURIComponent(text)}`) },
    ]);
  };

  const opts = lang === "hi" ? q.options.hi : q.options.en;
  const qText = pick(q.q, lang);
  const sectionName = (i: number) => pick(test.sections[i]?.name, lang) || `${t("section")} ${i + 1}`;
  const marks = test.marks ?? (test.scoring.kind === "rpcNeg3" ? { c: 1, w: 1 / 3 } : { c: 1, w: 0 });
  const wrong = wrongMarks(marks, q.section);

  if (submitting) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg, alignItems: "center", justifyContent: "center", gap: space.md }}>
        <ActivityIndicator color={brand.navy} size="large" />
        <Txt>{t("checking")}</Txt>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={["top", "bottom"]}>
      <View style={{ backgroundColor: c.header, paddingHorizontal: space.md, paddingVertical: space.sm, flexDirection: "row", alignItems: "center", gap: space.sm }}>
        <Txt w="semibold" color="#fff" size={14} numberOfLines={1} style={{ flex: 1 }}>{p(test.title)}</Txt>
        <View style={{ flexDirection: "row", backgroundColor: "rgba(255,255,255,0.15)", borderRadius: radius.pill }}>
          {(["hi", "en"] as Lang[]).map((l) => (
            <Pressable key={l} onPress={() => setLang(l)} accessibilityLabel={l === "hi" ? "हिंदी" : "English"} style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: lang === l ? brand.yellow : "transparent" }}>
              <Txt w="semibold" size={12} color={lang === l ? "#1B2440" : "#fff"}>{l === "hi" ? "हि" : "EN"}</Txt>
            </Pressable>
          ))}
        </View>
        <TimerPill key={part} endAt={endAt} later={(partCount - 1 - part) * partSec} warnAt={test.parts ? 120 : 300} />
        <Pressable onPress={() => setPaletteOpen(true)} accessibilityLabel={t("palette")} hitSlop={8}><Grid3x3 color="#fff" size={22} /></Pressable>
      </View>

      {test.sections.length > 1 ? (
        <ScrollView ref={tabs} horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, flexShrink: 0, borderBottomWidth: 1, borderBottomColor: c.border, backgroundColor: c.card }} contentContainerStyle={{ paddingHorizontal: space.sm }}>
          {test.sections.map((_, si) => {
            if (partSections && !partSections.includes(si)) return null;
            const firstQ = test.questions.findIndex((x) => x.section === si);
            const active = q.section === si;
            return (
              <Pressable key={si} onLayout={(e) => { tabX.current[si] = e.nativeEvent.layout.x; }} onPress={() => firstQ >= 0 && go(firstQ)} style={{ paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: 3, borderBottomColor: active ? c.accent : "transparent" }}>
                <Txt w={active ? "semibold" : "regular"} size={13} color={active ? c.accent : c.muted}>{sectionName(si)}</Txt>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <ScrollView ref={scroller} contentContainerStyle={{ padding: space.lg, gap: space.md }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Txt w="semibold" size={14} color={c.accent}>{`${t("question")} ${cur + 1}/${test.questions.length}`}</Txt>
          <Txt size={12} muted>{wrong > 0 ? `+${marks.c} / −${wrong === 1 / 3 ? "⅓" : wrong}` : `+${marks.c}`}</Txt>
        </View>
        {q.passage ? (
          <View style={{ backgroundColor: c.chip, borderRadius: radius.sm, padding: space.md }}>
            <RichText value={pick(q.passage, lang)} size={14} />
          </View>
        ) : null}
        <RichText value={qText} size={17} w="medium" />
        {q.figure ? <RichText value={q.figure} /> : null}
        <View style={{ gap: space.sm }}>
          {opts.map((o, i) => <OptionRow key={i} q={cur} i={i} value={o} sel={answers[cur] === i} onChoose={setAns} />)}
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
          <ToolBtn label={marked[cur] ? t("unmark") : t("markReview")} active={!!marked[cur]} color={brand.review} icon={<Flag color={marked[cur] ? "#fff" : brand.review} size={16} />} onPress={toggleMark} />
          <ToolBtn label={t("bookmark")} active={bookmarks.has(cur)} color={brand.blue} icon={bookmarks.has(cur) ? <BookmarkCheck color="#fff" size={16} /> : <Bookmark color={brand.blue} size={16} />} onPress={() => void toggleBookmark()} />
          <ToolBtn label={t("report")} color={c.muted} onPress={report} />
          {answers[cur] !== null && answers[cur] !== undefined ? <ToolBtn label={t("clear")} color={brand.error} onPress={clear} /> : null}
        </View>
      </ScrollView>

      <View style={{ flexDirection: "row", gap: space.sm, padding: space.md, borderTopWidth: 1, borderTopColor: c.border, backgroundColor: c.card }}>
        <Button title={t("prev")} kind="secondary" small onPress={() => go(cur - 1)} disabled={cur === first} style={{ flex: 1 }} />
        <Button title={t("review")} kind="secondary" small onPress={markAndNext} style={{ flex: 1 }} />
        {cur === last && !lastPart ? (
          <Button title={t("partFinish")} kind="danger" small onPress={finishPart} style={{ flex: 1.3 }} />
        ) : cur === last ? (
          <Button title={t("submitShort")} kind="danger" small onPress={() => setConfirmOpen(true)} style={{ flex: 1.3 }} />
        ) : (
          <Button title={t("saveNext")} small onPress={() => go(cur + 1)} style={{ flex: 1.3 }} />
        )}
      </View>

      <PaletteModal visible={paletteOpen} onClose={() => setPaletteOpen(false)} test={test} states={states} current={cur} onJump={go} onSubmit={lastPart ? () => { setPaletteOpen(false); setConfirmOpen(true); } : finishPart} sectionName={sectionName} only={partSections} submitLabel={lastPart ? undefined : t("partFinish")} />

      <Modal visible={confirmOpen} transparent animationType="fade" onRequestClose={() => setConfirmOpen(false)}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.45)", justifyContent: "center", padding: space.xl }}>
          <View style={{ backgroundColor: c.card, borderRadius: radius.lg, padding: space.xl, gap: space.md }}>
            <Txt w="bold" size={18}>{t("submitConfirm")}</Txt>
            <Txt>{`${t("answered")}: ${counts.answered}`}</Txt>
            <Txt>{`${t("notAnswered")}: ${test.questions.length - counts.answered}`}</Txt>
            <Txt>{`${t("marked")}: ${counts.marked}`}</Txt>
            <TimeLeftText endAt={endAt} />
            <View style={{ flexDirection: "row", gap: space.sm }}>
              <Button title={t("cancel")} kind="secondary" onPress={() => setConfirmOpen(false)} style={{ flex: 1 }} />
              <Button title={t("submitShort")} kind="danger" onPress={() => void submit(false)} style={{ flex: 1 }} />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function ToolBtn({ label, icon, onPress, active, color }: { label: string; icon?: React.ReactNode; onPress: () => void; active?: boolean; color: string }) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: color, backgroundColor: active ? color : c.card, minHeight: 36 }}>
      {icon}
      <Txt size={13} w="medium" color={active ? "#fff" : color}>{label}</Txt>
    </Pressable>
  );
}
