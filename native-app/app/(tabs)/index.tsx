import React, { useEffect, useMemo, useState } from "react";
import { AppState, Linking, View } from "react-native";
import { router } from "expo-router";
import { Check, ChevronRight, Newspaper, PlayCircle, Target, Trophy } from "@/components/icons";
import { GradientBox, SiteTile, SiteTopBar } from "@/components/SiteParts";
import { Button, Card, Pill, ProgressBar, Screen, SectionTitle, Skeleton, Txt } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { brand, radius, space, useColors } from "@/lib/theme";
import { useAuth } from "@/store/auth";
import { useSettings } from "@/store/settings";
import { useAttempts, useCaDay, useStudyStats } from "@/hooks/data";
import { localDay } from "@/services/attempts";
import { SERIES, seriesById } from "@/data/catalog";

// Home tiles copy the website home folders (app mode). Bridge Course is hidden in the app on the site too.
const HOME_TILES = [
  [
    { id: "mytest", emoji: "📝", title: "My Test", sub: { hi: "डैशबोर्ड और आपकी तैयारी", en: "Dashboard and Your Preparation" }, color: "#0F766E", href: "/my-tests" },
    { id: "series", emoji: "🎓", title: "Test Series", sub: { hi: "परीक्षा फ़ोल्डर चुनें", en: "Choose an Exam Folder" }, color: "#6D28D9", href: "/exams" },
  ],
  [
    { id: "ca", emoji: "📰", title: "Current Affairs", sub: { hi: "रोज़ का करंट अफेयर्स", en: "Daily Current Affairs" }, color: "#B45309", href: "/current-affairs" },
    { id: "cpct", emoji: "⌨️", title: "MP CPCT Test", sub: { hi: "CPCT मॉक टेस्ट", en: "CPCT Mock Tests" }, color: "#DB2777", href: "/series/cpct-exam" },
  ],
  [
    { id: "ebooks", emoji: "📖", title: "E-books / PDF Notes", sub: { hi: "डिजिटल अध्ययन सामग्री", en: "Digital Study Materials" }, color: "#BE185D", href: "/ebooks" },
  ],
];
const SOCIAL = [
  { name: "Telegram", sub: "ग्रुप जॉइन करें", url: "https://t.me/+OBFcaMOr5RUwMGY1", color: "#229ED9", letter: "T" },
  { name: "Facebook", sub: "पेज फॉलो करें", url: "https://www.facebook.com/share/18gtBX1C7J/", color: "#1877F2", letter: "f" },
  { name: "Instagram", sub: "@tettesthub", url: "https://www.instagram.com/tettesthub/", color: "#E1306C", letter: "◎" },
];

export default function Home() {
  const { t, p, lang } = useT();
  const c = useColors();
  const profile = useAuth((s) => s.profile);
  const goal = useSettings((s) => s.dailyGoal);
  const stats = useStudyStats();
  const inProgress = useAttempts("in_progress");
  const done = useAttempts("submitted");
  const ca = useCaDay();
  // 65: the day changes while the app stays open: recompute "days left" when the date changes or the app returns
  const [dayStamp, setDayStamp] = useState(localDay(new Date()));
  useEffect(() => {
    const tick = () => setDayStamp((d) => { const n = localDay(new Date()); return n === d ? d : n; });
    const sub = AppState.addEventListener("change", (s) => { if (s === "active") tick(); });
    const id = setInterval(tick, 60_000);
    return () => { sub.remove(); clearInterval(id); };
  }, []);

  const name = profile?.full_name?.trim() || profile?.student_id || "";
  const resume = inProgress.data?.[0];
  const answered = resume ? resume.answers.filter((a) => a !== null).length : 0;
  const recentSeries = useMemo(() => {
    const ids: string[] = [];
    for (const a of [...(inProgress.data ?? []), ...(done.data ?? [])]) if (!ids.includes(a.series_id)) ids.push(a.series_id);
    return ids.slice(0, 3).map(seriesById).filter((s) => !!s);
  }, [inProgress.data, done.data]);
  const recommended = useMemo(() => {
    // No exam dates in the app (Play policy, 15 Dec 2026): suggest series the student hasn't opened yet.
    return SERIES.filter((s) => !recentSeries.some((r) => r?.id === s.id)).slice(0, 4);
  }, [recentSeries]);

  const week = useMemo(() => {
    const out: { key: string; label: string; on: boolean }[] = [];
    const base = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(base.getDate() - i);
      out.push({ key: localDay(d), label: d.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { weekday: "narrow" }), on: !!stats.data?.days.has(localDay(d)) });
    }
    return out;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stats.data, lang, dayStamp]);
  const streak = useMemo(() => {
    const days = stats.data?.days;
    if (!days) return 0;
    let n = 0;
    for (let i = 0; i < 60; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      if (days.has(localDay(d))) n++;
      else if (i === 0) continue; // today not done yet keeps yesterday's streak
      else break;
    }
    return n;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stats.data, dayStamp]);

  const refresh = () => {
    void stats.refetch();
    void inProgress.refetch();
    void ca.refetch();
  };

  return (
    <Screen refreshing={ca.isRefetching} onRefresh={refresh}>
      {/* Same look as the website home (tettesthub.in): top bar, greeting, purple banner, folder tiles */}
      <SiteTopBar accountLabel={p({ hi: "मेरा अकाउंट", en: "MY ACCOUNT" })} />
      <View style={{ flexDirection: "row", paddingHorizontal: space.md, paddingTop: space.sm }}>
        <View style={{ backgroundColor: c.card, borderRadius: radius.pill, borderWidth: 1, borderColor: c.border, paddingHorizontal: 12, paddingVertical: 4 }}>
          <Txt size={13}>🙏 {p({ hi: "नमस्कार", en: "Namaskar" })}, <Txt w="bold" size={13} color={c.accent}>{name || p({ hi: "विद्यार्थी", en: "Student" })}</Txt></Txt>
        </View>
      </View>
      <GradientBox id="hero" from="#3B1D8F" to="#7C4DFF" style={{ margin: space.md, borderRadius: radius.lg, padding: space.lg, paddingVertical: space.xl }}>
        <View style={{ alignSelf: "flex-start", backgroundColor: "#FFF3A6", borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 4, marginBottom: space.md }}>
          <Txt w="bold" size={12} color="#29203B">{p({ hi: "सभी परीक्षाओं के मॉक टेस्ट", en: "Mock Tests for All Exams" })}</Txt>
        </View>
        <Txt w="bold" size={24} color="#fff" style={{ lineHeight: 32 }}>{p({ hi: "अपनी परीक्षा की तैयारी यहीं से शुरू करें", en: "Start Preparing for Your Exam Here" })}</Txt>
        <Txt w="semibold" size={14} color={brand.yellow} style={{ marginTop: 6 }}>{p({ hi: "तैयारी. अभ्यास. सफलता.", en: "Prepare. Practice. Succeed." })}</Txt>
      </GradientBox>
      <View style={{ paddingHorizontal: space.sm }}>
        {HOME_TILES.map((row, i) => (
          <View key={i} style={{ flexDirection: "row" }}>
            {row.map((tl) => <SiteTile key={tl.id} id={`tile-${tl.id}`} emoji={tl.emoji} title={tl.title} sub={p(tl.sub)} color={tl.color} onPress={() => router.push(tl.href as never)} />)}
          </View>
        ))}
      </View>
      <View style={{ paddingHorizontal: space.lg, marginTop: space.md }}>
        <GradientBox id="goal" from="#4B278C" to="#272036" style={{ borderRadius: radius.lg, padding: space.md, gap: space.sm }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Target color={brand.yellow} size={18} />
            <Txt w="semibold" color="#fff" style={{ flex: 1 }}>{t("dailyGoal")}</Txt>
            <Txt w="bold" color="#fff">{stats.data ? `${Math.min(stats.data.today, goal)}/${goal}` : "–"}</Txt>
          </View>
          <ProgressBar value={stats.data ? stats.data.today / goal : 0} color={brand.yellow} />
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 4 }}>
            {week.map((d) => (
              <View key={d.key} style={{ alignItems: "center", gap: 2 }}>
                <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: d.on ? brand.success : "rgba(255,255,255,0.15)", alignItems: "center", justifyContent: "center" }}>
                  {d.on ? <Check color="#fff" size={16} /> : null}
                </View>
                <Txt size={11} color="rgba(255,255,255,0.8)">{d.label}</Txt>
              </View>
            ))}
          </View>
          <Txt size={12} color="rgba(255,255,255,0.85)">{streak > 0 ? `🔥 ${streak} ${t("dayStreak")}` : t("startStreak")}</Txt>
        </GradientBox>
      </View>

      <View style={{ paddingHorizontal: space.lg, gap: space.md, marginTop: space.lg }}>
        {resume ? (
          <Card>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <PlayCircle color={brand.blue} size={20} />
              <Txt w="semibold" style={{ flex: 1 }}>{t("continueTest")}</Txt>
            </View>
            <Txt w="medium" numberOfLines={2}>{resume.title}</Txt>
            <Txt size={13} muted style={{ marginVertical: 6 }}>{`${answered}/${resume.q_count} ${t("answeredLower")} · ${Math.ceil(resume.remaining_sec / 60)} ${t("minLeft")}`}</Txt>
            <ProgressBar value={answered / Math.max(1, resume.q_count)} />
            <Button title={t("resume")} onPress={() => router.push({ pathname: "/test/[key]", params: { key: resume.test_key } })} style={{ marginTop: space.md }} />
          </Card>
        ) : null}

        <Card style={{ backgroundColor: brand.yellow, borderColor: brand.yellow }} onPress={() => router.push("/current-affairs")}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <Newspaper color="#1B2440" size={20} />
            <Txt w="bold" color="#1B2440" style={{ flex: 1 }}>{t("todayCA")}</Txt>
            {ca.data ? <Pill text={formatDay(ca.data.day, lang)} color="#1B2440" bg="rgba(0,0,0,0.08)" /> : null}
          </View>
          {ca.isLoading ? <Skeleton height={40} style={{ marginTop: 8, backgroundColor: "rgba(0,0,0,0.06)" }} /> : ca.data ? (
            <View style={{ marginTop: 8, gap: 2 }}>
              {ca.data.items.slice(0, 3).map((it) => (
                <Txt key={it.id} size={14} color="#1B2440" numberOfLines={1}>• {p(it.title)}</Txt>
              ))}
            </View>
          ) : <Txt size={13} color="#1B2440" style={{ marginTop: 6 }}>{ca.isError ? t("loadError") : t("noCaYet")}</Txt>}
          <Txt w="semibold" color={brand.navy} style={{ marginTop: 8 }}>{t("readNow")} →</Txt>
        </Card>

        {ca.data?.quiz?.length ? (
          <Card onPress={() => router.push({ pathname: "/ca-quiz/[day]", params: { day: ca.data!.day } })}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <Trophy color={brand.review} size={22} />
              <View style={{ flex: 1 }}>
                <Txt w="semibold">{t("quiz")}</Txt>
                <Txt size={13} muted>{`${ca.data.quiz.length} ${t("questions")}`}</Txt>
              </View>
              <Button title={t("startQuiz")} small onPress={() => router.push({ pathname: "/ca-quiz/[day]", params: { day: ca.data!.day } })} />
            </View>
          </Card>
        ) : null}
      </View>

      {recentSeries.length ? (
        <>
          <SectionTitle title={t("recentSeries")} />
          <View style={{ paddingHorizontal: space.lg, gap: space.sm }}>
            {recentSeries.map((s) => (
              <Card key={s!.id} onPress={() => router.push({ pathname: "/series/[id]", params: { id: s!.id } })} style={{ padding: space.md, flexDirection: "row", alignItems: "center" }}>
                <Txt w="medium" style={{ flex: 1 }}>{p(s!.title)}</Txt>
                <ChevronRight color={c.muted} size={18} />
              </Card>
            ))}
          </View>
        </>
      ) : null}

      {recommended.length ? (
        <>
          <SectionTitle title={t("recommended")} />
          <View style={{ paddingHorizontal: space.lg, gap: space.sm }}>
            {recommended.map((s) => (
              <Card key={s.id} onPress={() => router.push({ pathname: "/series/[id]", params: { id: s.id } })} style={{ padding: space.md }}>
                <Txt w="medium">{p(s.title)}</Txt>
                <Txt size={12} muted>{`${s.count} ${t("tests")} · ${s.questions} ${t("questions")} · ${s.minutes} ${t("minutes")}`}</Txt>
              </Card>
            ))}
          </View>
        </>
      ) : null}
      {/* "हमसे जुड़ें / Follow us" like the website home */}
      <Txt w="bold" size={16} center style={{ marginTop: space.xl, marginBottom: space.sm }}>हमसे जुड़ें / Follow us</Txt>
      <View style={{ paddingHorizontal: space.md, flexDirection: "row", flexWrap: "wrap", gap: space.sm }}>
        {SOCIAL.map((so) => (
          <Card key={so.name} onPress={() => void Linking.openURL(so.url)} accessibilityLabel={so.name} style={{ flexGrow: 1, flexBasis: "45%", padding: space.md, flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: so.color, alignItems: "center", justifyContent: "center" }}>
              <Txt w="bold" color="#fff" size={14}>{so.letter}</Txt>
            </View>
            <View style={{ flex: 1 }}>
              <Txt w="semibold" size={15}>{so.name}</Txt>
              <Txt size={11} muted>{so.sub}</Txt>
            </View>
          </Card>
        ))}
      </View>
    </Screen>
  );
}

export function formatDay(day: string, lang: string) {
  const d = new Date(`${day}T00:00:00`);
  if (Number.isNaN(d.getTime())) return day;
  return d.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "short", year: "numeric" });
}
export function statusLabel(s: string, lang: string) {
  const m: Record<string, [string, string]> = {
    CONFIRMED: ["पक्की तिथि", "Confirmed"],
    TENTATIVE: ["संभावित", "Tentative"],
    EXPECTED: ["अपेक्षित", "Expected"],
    TBA: ["घोषित होना बाकी", "To be announced"],
    COMPLETED: ["हो चुकी", "Completed"],
  };
  const v = m[s];
  return v ? (lang === "hi" ? v[0] : v[1]) : s;
}
