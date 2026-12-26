import React, { useCallback, useMemo, useState } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { setStatusBarStyle } from "expo-status-bar";
import { BookOpen, ChevronRight, Search } from "@/components/icons";
import { EmptyState, Txt } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { font, radius, space, useIsDark } from "@/lib/theme";
import { SERIES, type Series } from "@/data/catalog";
import { EXAMS } from "@/services/exams";

// Same exam folders, order and colours as the website page "Test Series" (course-folders.html).
type Folder = { key: string; emoji: string; name: string; color: string; ids: string[] };
const FOLDERS: Folder[] = [
  { key: "ssc", emoji: "🎯", name: "SSC", color: "#F97316", ids: ["hub-sscgd", "hub-ssccgl", "hub-sscmts", "hub-sscchsl"] },
  { key: "esb", emoji: "📋", name: "MP ESB / VYAPAM", color: "#8B5CF6", ids: ["hub-group4", "hub-nt", "hub-forest", "hub-abkari", "hub-pnst", "hub-g2aeo", "hub-g3civil", "hub-g5nurse"] },
  { key: "hc", emoji: "⚖️", name: "MP High Court", color: "#14B8A6", ids: ["hub-ag3"] },
  { key: "police", emoji: "👮", name: "MP Police", color: "#EF4444", ids: ["hub-pcgd", "hub-pcdr", "hub-mpsi", "hub-asi"] },
  { key: "rrb", emoji: "🚆", name: "RRB Railway", color: "#0EA5E9", ids: ["rrbntpc-g-full", "rrbntpc-g-ga", "rrbntpc-g-maths", "rrbntpc-g-reason", "rrbntpc-u-full", "rrbntpc-u-ga", "rrbntpc-u-maths", "rrbntpc-u-reason", "hub-rrbsm", "hub-rrbalp", "hub-rrbgd", "hub-rrbrpf", "hub-rrbpara"] },
  { key: "mppsc", emoji: "🏛️", name: "MPPSC", color: "#6366F1", ids: ["hub-mppsc", "hub-mppsc2"] },
  { key: "net", emoji: "🎓", name: "UGC NET", color: "#EC4899", ids: ["hub-netp1", "hub-neteng"] },
  { key: "tet", emoji: "📚", name: "Teacher Eligibility Test", color: "#84CC16", ids: ["tetp-hindi", "tetp-english", "tetp-sanskrit", "tets-hindi", "tets-english", "tets-maths", "tets-science", "tets-sst", "hub-tetv3-eng", "hub-tetv3-san", "hub-tetv2", "hub-uptet", "hub-ctet1", "hub-ctet2ms", "hub-ctet2sst", "ctet-p1-cdp"] },
];
const inFolder = new Set(FOLDERS.flatMap((f) => f.ids));
const OTHERS = SERIES.filter((s) => !inFolder.has(s.id)); // e.g. MP CPCT, Navodaya: "अन्य उपलब्ध मॉक टेस्ट" on the site
const DARK = { bg: "#0F0C1D", card: "#1B1630", border: "#2E2747", text: "#F4F1FF", muted: "#B9B2D0", pill: "#2B2347" };

export default function Exams() {
  const { p } = useT();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const hits = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return null;
    return SERIES.filter((s) => `${s.title.hi} ${s.title.en}`.toLowerCase().includes(needle));
  }, [q]);
  const examHits = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return [];
    return EXAMS.filter((e) => `${e.name.hi} ${e.name.en} ${e.shortName}`.toLowerCase().includes(needle)).slice(0, 5);
  }, [q]);
  const folder = FOLDERS.find((f) => f.key === open);
  // This page is dark like the website folder page: light status-bar icons while it is open.
  const dark = useIsDark();
  useFocusEffect(useCallback(() => {
    setStatusBarStyle("light");
    return () => setStatusBarStyle(dark ? "light" : "dark");
  }, [dark]));

  return (
    <SafeAreaView edges={["top"]} style={{ flex: 1, backgroundColor: DARK.bg }}>
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: space.xl * 2 }} keyboardShouldPersistTaps="handled">
        <Txt w="bold" size={18} color="#fff">TET <Txt w="bold" size={18} color="#A78BFA">TEST HUB</Txt></Txt>
        <View style={{ alignSelf: "flex-start", backgroundColor: DARK.pill, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 4, marginTop: space.lg }}>
          <Txt w="bold" size={11} color="#DDD6FE">COURSES · EXAM FOLDERS</Txt>
        </View>
        <Txt w="bold" size={24} color="#fff" style={{ marginTop: space.sm, lineHeight: 34 }}>{p({ hi: "अपनी परीक्षा चुनें", en: "Choose your exam" })}</Txt>
        <Txt size={14} color={DARK.muted}>{p({ hi: "यहाँ हर परीक्षा का अलग फ़ोल्डर है। जिस परीक्षा की तैयारी करनी है, उसी पर टैप करें—सीधे उस परीक्षा के मॉक टेस्ट खुलेंगे।", en: "Every exam has its own folder. Tap the exam you are preparing for to open its mock tests." })}</Txt>

        <View style={{ marginTop: space.lg, flexDirection: "row", alignItems: "center", backgroundColor: DARK.card, borderRadius: radius.md, borderWidth: 1, borderColor: DARK.border, paddingHorizontal: 12 }}>
          <Search color={DARK.muted} size={18} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder={p({ hi: "परीक्षा खोजें", en: "Search exams" })}
            placeholderTextColor={DARK.muted}
            accessibilityLabel={p({ hi: "परीक्षा खोजें", en: "Search exams" })}
            style={{ flex: 1, paddingVertical: 10, paddingHorizontal: 8, fontFamily: font.regular, fontSize: 15, color: DARK.text, minHeight: 44 }}
          />
        </View>

        {hits ? (
          <View style={{ marginTop: space.md, gap: space.sm }}>
            {examHits.map((e) => (
              <Row key={e.id} title={p(e.name)} color="#A78BFA" onPress={() => router.push({ pathname: "/exam-info/[id]", params: { id: e.id } })} icon />
            ))}
            {hits.map((s) => <SeriesRow key={s.id} s={s} color="#A78BFA" />)}
            {!hits.length && !examHits.length ? <EmptyState message={p({ hi: "कुछ नहीं मिला", en: "No match" })} /> : null}
          </View>
        ) : (
          <>
            <View style={{ marginTop: space.lg, flexDirection: "row", flexWrap: "wrap", marginHorizontal: -space.xs }}>
              {FOLDERS.map((f) => {
                const active = open === f.key;
                return (
                  <Pressable
                    key={f.key}
                    onPress={() => setOpen(active ? null : f.key)}
                    accessibilityRole="button"
                    accessibilityState={{ expanded: active }}
                    style={({ pressed }) => ({ width: "50%", padding: space.xs, opacity: pressed ? 0.85 : 1 })}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, minHeight: 56, paddingHorizontal: 10, borderRadius: radius.md, borderWidth: 1.5, borderColor: f.color, backgroundColor: active ? f.color + "40" : f.color + "1F" }}>
                      <View style={{ width: 30, height: 30, borderRadius: 8, backgroundColor: f.color + "55", alignItems: "center", justifyContent: "center" }}>
                        <Txt size={15}>{f.emoji}</Txt>
                      </View>
                      <Txt w="bold" size={13} color="#fff" style={{ flex: 1, lineHeight: 17 }}>{f.name}</Txt>
                      <Txt w="bold" size={14} color={f.color}>{active ? "⌃" : "⌄"}</Txt>
                    </View>
                  </Pressable>
                );
              })}
            </View>
            {folder ? (
              <View style={{ marginTop: space.sm, gap: space.sm }}>
                <Txt w="bold" size={16} color="#fff">{`${folder.emoji} ${folder.name}`}</Txt>
                {folder.ids.map((id) => SERIES.find((s) => s.id === id)).filter((s): s is Series => !!s).map((s) => <SeriesRow key={s.id} s={s} color={folder.color} />)}
              </View>
            ) : null}
            <Txt w="bold" size={16} color="#fff" style={{ marginTop: space.xl, marginBottom: space.sm }}>{p({ hi: "अन्य उपलब्ध मॉक टेस्ट", en: "Other available mock tests" })}</Txt>
            <View style={{ gap: space.sm }}>
              {OTHERS.map((s) => <SeriesRow key={s.id} s={s} color="#A78BFA" />)}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function SeriesRow({ s, color }: { s: Series; color: string }) {
  const { t, p } = useT();
  return <Row title={p(s.title)} sub={`${s.count} ${t("tests")} · ${s.questions} ${t("questions")}`} color={color} onPress={() => router.push({ pathname: "/series/[id]", params: { id: s.id } })} />;
}

function Row({ title, sub, color, onPress, icon }: { title: string; sub?: string; color: string; onPress: () => void; icon?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={title} style={({ pressed }) => ({ flexDirection: "row", alignItems: "center", gap: 10, padding: space.md, borderRadius: radius.md, backgroundColor: DARK.card, borderWidth: 1, borderColor: DARK.border, borderLeftWidth: 4, borderLeftColor: color, opacity: pressed ? 0.85 : 1 })}>
      {icon ? <BookOpen color={color} size={18} /> : null}
      <View style={{ flex: 1 }}>
        <Txt w="semibold" size={14} color={DARK.text}>{title}</Txt>
        {sub ? <Txt size={12} color={DARK.muted}>{sub}</Txt> : null}
      </View>
      <ChevronRight color={DARK.muted} size={18} />
    </Pressable>
  );
}
