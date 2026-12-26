import React, { useMemo, useState } from "react";
import { ActivityIndicator, Alert, FlatList, Pressable, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Download, PlayCircle, RotateCcw } from "@/components/icons";
import { BackHeader } from "@/components/BackHeader";
import { Card, ErrorState, Pill, Screen, Txt } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { brand, space, useColors } from "@/lib/theme";
import { seriesById, testKey } from "@/data/catalog";
import { useCtx } from "@/store/auth";
import { useAttempts, useUid } from "@/hooks/data";
import { fetchTest } from "@/services/tests";
import { listDownloads, saveTest } from "@/services/offline";
import { markingText } from "@/lib/marking";
import { listTyping, paperTyping } from "@/typing/history";

export default function SeriesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const series = seriesById(String(id));
  const { t, p, lang } = useT();
  const c = useColors();
  const ctx = useCtx();
  const uid = useUid();
  const attempts = useAttempts();
  const [busyN, setBusyN] = useState<number | null>(null);
  const downloads = useQuery({ queryKey: ["downloads", uid], enabled: !!uid, queryFn: () => listDownloads(uid!) });

  const cpct = series?.id === "cpct-exam"; // a CPCT paper = MCQ + English typing + Hindi typing
  const typing = useQuery({ queryKey: ["typing", uid], enabled: !!uid && cpct, queryFn: () => listTyping(uid!) });

  const byTest = useMemo(() => {
    const m = new Map<string, { inProgress: boolean; pending: boolean; best: number | null; max: number | null; tries: number }>();
    for (const a of attempts.data ?? []) {
      if (a.series_id !== series?.id) continue;
      const e = m.get(a.test_key) ?? { inProgress: false, pending: false, best: null, max: null, tries: 0 };
      if (a.status === "in_progress") e.inProgress = true;
      if (a.status === "queued") e.pending = true; // 46
      if (a.result) {
        e.tries++;
        e.best = e.best === null ? a.result.score : Math.max(e.best, a.result.score);
        e.max = a.result.max;
      }
      m.set(a.test_key, e);
    }
    return m;
  }, [attempts.data, series?.id]);

  if (!series) return <Screen><BackHeader title={t("exams")} /><ErrorState message={t("notFound")} /></Screen>;
  const dl = new Set((downloads.data ?? []).map((d) => d.test_key));

  const download = async (n: number) => {
    if (!ctx || busyN !== null) return; // one download at a time, so a double tap doesn't start two
    setBusyN(n);
    try {
      const r = await fetchTest(series, n, ctx);
      if (r.status === "ok" && !r.offline) {
        await saveTest(ctx.userId, r.test, "download");
        void downloads.refetch();
        Alert.alert(t("downloadedOk"));
      } else Alert.alert(r.status === "offline" || (r.status === "ok" && r.offline) ? t("needInternet") : t("loadError"));
    } catch {
      Alert.alert(t("loadError"));
    } finally {
      setBusyN(null);
    }
  };

  return (
    <Screen scroll={false}>
      <FlatList
        data={Array.from({ length: series.count }, (_, i) => i + 1)}
        keyExtractor={(n) => String(n)}
        initialNumToRender={12}
        contentContainerStyle={{ gap: space.sm, paddingBottom: space.xl * 2 + space.lg }}
        ListHeaderComponent={
          <>
            <BackHeader title={p(series.title)} subtitle={`${series.count} ${t("tests")} · ${series.questions} ${t("questions")} · ${series.minutes} ${t("minutes")}`} />
            <View style={{ paddingHorizontal: space.lg, paddingTop: space.lg }}>
              <Card style={{ gap: 4 }}>
                <Txt w="semibold">{t("pattern")}</Txt>
                <Txt size={14} muted>{markingText(series.scoring, lang)}</Txt>
                <Txt size={13} muted>{`${series.count}/${series.count} ${t("openForYou")}`}</Txt>
                {cpct ? <Txt size={13} muted>{p({ hi: "हर पेपर के 3 भाग: MCQ 75 मिनट, अंग्रेज़ी टाइपिंग 15 मिनट, हिंदी टाइपिंग 15 मिनट", en: "Each paper has 3 parts: MCQ 75 min, English typing 15 min, Hindi typing 15 min" })}</Txt> : null}
                {series.examIds[0] ? (
                  <Pressable onPress={() => router.push({ pathname: "/exam-info/[id]", params: { id: series.examIds[0]! } })}>
                    <Txt size={14} color={brand.blue} w="medium">{t("examDetails")} →</Txt>
                  </Pressable>
                ) : null}
              </Card>
            </View>
          </>
        }
        renderItem={({ item: n }) => {
          const key = testKey(series.id, n);
          const info = byTest.get(key);
          const card = (
            <Card style={{ marginHorizontal: space.lg, flexDirection: "row", alignItems: "center", gap: space.md, padding: space.md }}
              onPress={() => router.push({ pathname: "/test/[key]", params: { key } })}
              accessibilityLabel={`${t("test")} ${n}`}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: c.chip, alignItems: "center", justifyContent: "center" }}>
                <Txt w="bold" color={brand.navy}>{n}</Txt>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Txt w="semibold">{`${t("test")} ${n}`}</Txt>
                <View style={{ flexDirection: "row", gap: 6, flexWrap: "wrap" }}>
                  {info?.inProgress ? <Pill text={t("inProgress")} color={brand.review} /> : null}
                  {info?.pending ? <Pill text={t("scorePending")} color={brand.review} /> : null}
                  {info?.best !== null && info?.best !== undefined ? <Pill text={`${t("best")} ${info.best}/${info.max}`} color={brand.success} /> : null}
                  {dl.has(key) ? <Pill text={t("offlineReady")} color={brand.blue} /> : null}
                </View>
              </View>
              {!dl.has(key) ? (
                <Pressable onPress={() => void download(n)} accessibilityLabel={t("download")} hitSlop={8} style={{ padding: 4 }}>
                  {busyN === n ? <ActivityIndicator color={brand.navy} size="small" /> : <Download color={c.muted} size={20} />}
                </Pressable>
              ) : null}
              {info?.inProgress ? <PlayCircle color={brand.review} size={24} /> : info?.tries ? <RotateCcw color={brand.navy} size={22} /> : <CheckCircle2 color={brand.navy} size={22} />}
            </Card>
          );
          if (!cpct) return card;
          const best = paperTyping(typing.data ?? [], n);
          return (
            <View style={{ gap: 6 }}>
              {card}
              <View style={{ flexDirection: "row", gap: 6, marginHorizontal: space.lg, marginBottom: space.sm }}>
                {(["en", "hi"] as const).map((l) => (
                  <Pressable key={l} onPress={() => router.push({ pathname: "/typing/cpct", params: { n, lang: l } })} accessibilityRole="button" accessibilityLabel={`${t("test")} ${n} ${l === "en" ? "English typing" : "Hindi typing"}`}
                    style={({ pressed }) => ({ flex: 1, minHeight: 44, borderRadius: 10, backgroundColor: c.chip, alignItems: "center", justifyContent: "center", paddingHorizontal: 6, opacity: pressed ? 0.8 : 1 })}>
                    <Txt w="semibold" size={13} color={c.accent}>{l === "en" ? p({ hi: "⌨️ अंग्रेज़ी टाइपिंग", en: "⌨️ English typing" }) : p({ hi: "⌨️ हिंदी टाइपिंग", en: "⌨️ Hindi typing" })}</Txt>
                    {best[l] !== undefined ? <Txt size={11} muted>{`${best[l]} Net WPM`}</Txt> : null}
                  </Pressable>
                ))}
              </View>
            </View>
          );
        }}
      />
    </Screen>
  );
}
